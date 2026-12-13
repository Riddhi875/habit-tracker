const express = require('express');
const cors = require('cors');
const habitRoutes = require('./routes/habitRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// The Express app lives here (separate from server.js) so tests can import it without a database.
const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/habits', habitRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
