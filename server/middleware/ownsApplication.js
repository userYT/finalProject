const pool = require('../db/pool');

// Authorization middleware (devlab slides 14-15, Principle of Least Privilege).
// Use after `auth`. Makes sure the application in the URL (:id or :appId)
// belongs to the signed-in user:
//   - application does not exist   -> 404 Not Found
//   - it belongs to someone else   -> 403 Forbidden
async function ownsApplication(req, res, next) {
  const appId = req.params.id || req.params.appId;

  if (!/^\d+$/.test(String(appId))) {
    return res.status(404).json({ error: 'Application not found' });
  }

  try {
    const result = await pool.query('SELECT user_id FROM applications WHERE id = $1', [appId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Application not found' });
    }
    if (result.rows[0].user_id !== req.userId) {
      return res.status(403).json({ error: 'You do not have access to this application' });
    }
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = ownsApplication;
