require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const origin = process.env.CLIENT_ORIGIN;
app.use(cors(origin ? { origin: origin.split(',').map((s) => s.trim()) } : {}));
app.use(express.json());

app.get('/', (req, res) => res.json({ status: 'SplitEasy API running' }));
const auth = require('./middleware/auth');
app.use('/api/auth', require('./routes/auth'));
app.use('/api/people', auth, require('./routes/people'));
app.use('/api/expenses', auth, require('./routes/expenses'));

app.use((req, res) => res.status(404).json({ error: 'Not found.' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error. Please try again.' });
});

const PORT = process.env.PORT || 5000;
for (const key of ['MONGO_URI', 'JWT_SECRET']) {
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
