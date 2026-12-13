require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const clientUrl = (process.env.CLIENT_URL || '').trim().replace(/\/+$/, '');
app.use(cors({ origin: clientUrl || false }));
app.use(express.json());

app.get('/', (req, res) => res.json({ status: 'SplitEasy API running' }));
app.get('/api/health', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'unavailable' });
});
const auth = require('./middleware/auth');
app.use('/api/auth', require('./routes/auth'));
app.use('/api/groups', auth, require('./routes/groups'));

app.use((req, res) => res.status(404).json({ error: 'Not found.' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error. Please try again.' });
});

const PORT = process.env.PORT || 5000;
for (const key of ['MONGO_URI', 'JWT_SECRET', 'CLIENT_URL']) {
  if (!process.env[key]) {
    console.error(`${key} is missing. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }
}
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
