const express = require('express');
const pool = require('../db/pool');
const auth = require('../middleware/auth');
const ownsApplication = require('../middleware/ownsApplication');

const router = express.Router();
// Every route below requires a signed-in user.
router.use(auth);

const STATUSES = ['Wishlist', 'Applied', 'OA / Assessment', 'Interviewing', 'Offer', 'Rejected'];
const TYPES = ['Internship', 'New grad', 'Co-op'];

// Returns an error message for an invalid status or type, or null when both are fine.
function invalidField({ status, type }) {
  if (status !== undefined && !STATUSES.includes(status)) return `Status must be one of: ${STATUSES.join(', ')}`;
  if (type !== undefined && !TYPES.includes(type)) return `Type must be one of: ${TYPES.join(', ')}`;
  return null;
}

router.get('/', async (req, res) => {
  const { season_id } = req.query;
  try {
    let query = `
      SELECT a.*,
        COALESCE(json_agg(DISTINCT jsonb_build_object('id', r.id, 'name', r.name, 'date', r.date, 'notes', r.notes)) FILTER (WHERE r.id IS NOT NULL), '[]') as rounds,
        COALESCE(json_agg(DISTINCT jsonb_build_object('id', rem.id, 'text', rem.text, 'date', rem.date, 'is_done', rem.is_done)) FILTER (WHERE rem.id IS NOT NULL), '[]') as reminders,
        COALESCE(json_agg(DISTINCT jsonb_build_object('id', d.id, 'filename', d.filename, 'original_name', d.original_name)) FILTER (WHERE d.id IS NOT NULL), '[]') as documents
      FROM applications a
      LEFT JOIN rounds r ON r.application_id = a.id
      LEFT JOIN reminders rem ON rem.application_id = a.id
      LEFT JOIN documents d ON d.application_id = a.id
      WHERE a.user_id = $1
    `;
    const params = [req.userId];

    if (season_id) {
      query += ' AND a.season_id = $2';
      params.push(season_id);
    }

    query += ' GROUP BY a.id ORDER BY a.updated_at DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  const { season_id, company, position, type, location, status, deadline, job_posting_url } = req.body;
  if (!company || !position) {
    return res.status(400).json({ error: 'Company and position are required' });
  }
  const invalid = invalidField({ status, type });
  if (invalid) return res.status(400).json({ error: invalid });

  try {
    // The season must belong to this user (403 otherwise).
    const season = await pool.query('SELECT user_id FROM seasons WHERE id = $1', [season_id]);
    if (season.rows.length === 0) return res.status(404).json({ error: 'Season not found' });
    if (season.rows[0].user_id !== req.userId) {
      return res.status(403).json({ error: 'You do not have access to this season' });
    }

    const result = await pool.query(
      `INSERT INTO applications (user_id, season_id, company, position, type, location, status, deadline, job_posting_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [req.userId, season_id, company, position, type || 'Internship', location || '', status || 'Wishlist', deadline || null, job_posting_url || '']
    );
    const app = result.rows[0];
    app.rounds = [];
    app.reminders = [];
    app.documents = [];
    res.status(201).json(app);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', ownsApplication, async (req, res) => {
  const { company, position, type, location, status, deadline, job_posting_url } = req.body;
  const invalid = invalidField({ status, type });
  if (invalid) return res.status(400).json({ error: invalid });
  // Sending "deadline": null clears the date; leaving the key out keeps it.
  const deadlineSent = Object.prototype.hasOwnProperty.call(req.body, 'deadline');
  try {
    const result = await pool.query(
      `UPDATE applications SET company = COALESCE($1, company), position = COALESCE($2, position),
       type = COALESCE($3, type), location = COALESCE($4, location), status = COALESCE($5, status),
       deadline = CASE WHEN $10::boolean THEN $6::date ELSE deadline END,
       job_posting_url = COALESCE($7, job_posting_url), updated_at = NOW()
       WHERE id = $8 AND user_id = $9 RETURNING *`,
      [company, position, type, location, status, deadline || null, job_posting_url, req.params.id, req.userId, deadlineSent]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', ownsApplication, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM applications WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.userId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Rounds
router.post('/:id/rounds', ownsApplication, async (req, res) => {
  const { name, date, notes } = req.body;
  if (!name) return res.status(400).json({ error: 'Round name is required' });

  try {
    const result = await pool.query(
      'INSERT INTO rounds (application_id, name, date, notes) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.params.id, name, date || null, notes || '']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id/rounds/:roundId', ownsApplication, async (req, res) => {
  try {
    await pool.query('DELETE FROM rounds WHERE id = $1 AND application_id = $2', [req.params.roundId, req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Reminders
router.post('/:id/reminders', ownsApplication, async (req, res) => {
  const { text, date } = req.body;
  if (!text) return res.status(400).json({ error: 'Reminder text is required' });

  try {
    const result = await pool.query(
      'INSERT INTO reminders (application_id, text, date) VALUES ($1, $2, $3) RETURNING *',
      [req.params.id, text, date || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id/reminders/:remId', ownsApplication, async (req, res) => {
  const { is_done } = req.body;
  try {
    const result = await pool.query(
      'UPDATE reminders SET is_done = $1 WHERE id = $2 AND application_id = $3 RETURNING *',
      [is_done, req.params.remId, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id/reminders/:remId', ownsApplication, async (req, res) => {
  try {
    await pool.query('DELETE FROM reminders WHERE id = $1 AND application_id = $2', [req.params.remId, req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
