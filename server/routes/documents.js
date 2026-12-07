const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pool = require('../db/pool');
const auth = require('../middleware/auth');
const ownsApplication = require('../middleware/ownsApplication');

const router = express.Router();
router.use(auth);

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// ownsApplication runs BEFORE multer, so files from other users are never saved.
router.post('/:appId/documents', ownsApplication, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  try {
    const result = await pool.query(
      'INSERT INTO documents (application_id, filename, original_name) VALUES ($1, $2, $3) RETURNING *',
      [req.params.appId, req.file.filename, req.file.originalname]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Download a document. Only the owner can download, and the file name comes
// from the database (not the URL), so nobody can read other files on the server.
router.get('/:appId/documents/:docId/download', ownsApplication, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT filename, original_name FROM documents WHERE id = $1 AND application_id = $2',
      [req.params.docId, req.params.appId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'File not found' });

    const filePath = path.join(uploadDir, result.rows[0].filename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });
    res.download(filePath, result.rows[0].original_name);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:appId/documents/:docId', ownsApplication, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM documents WHERE id = $1 AND application_id = $2 RETURNING filename',
      [req.params.docId, req.params.appId]
    );
    if (result.rows.length > 0) {
      const filePath = path.join(uploadDir, result.rows[0].filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
