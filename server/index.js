const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// The JWT secret signs every token. It must come from .env, never from the code.
if (!process.env.JWT_SECRET) {
  console.error('Missing JWT_SECRET in server/.env (see .env.example)');
  process.exit(1);
}

const initDB = require('./db/init');
const authRoutes = require('./routes/auth');
const seasonRoutes = require('./routes/seasons');
const applicationRoutes = require('./routes/applications');
const documentRoutes = require('./routes/documents');

const app = express();
const PORT = process.env.PORT || 5000;

// Needed for correct client IPs (rate limiting) when hosted behind a proxy, e.g. Render.
app.set('trust proxy', 1);

app.use(cors());
app.use(express.json());
// Uploaded files are NOT served publicly any more; they are downloaded
// through an authenticated route in routes/documents.js.

app.use('/api/auth', authRoutes);
app.use('/api/seasons', seasonRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/applications', documentRoutes);

// Unknown API routes -> JSON 404 instead of the React page.
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));
  // Express 5 needs a named wildcard here; '*' crashes on start.
  app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
  });
}

initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
