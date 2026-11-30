const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sign(user) {
  return jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
}
function publicUser(u) {
  return { _id: u._id, name: u.name, email: u.email };
}
function respond(res, status, user) {
  res.status(status).json({ token: sign(user), user: publicUser(user) });
}

router.post('/register', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!name) return res.status(400).json({ error: 'Name is required.' });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Please enter a valid email.' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    if (await User.findOne({ email }))
      return res.status(400).json({ error: 'An account with this email already exists.' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });
    respond(res, 201, user);
  } catch (e) {
    if (e && e.code === 11000) return res.status(400).json({ error: 'An account with this email already exists.' });
    next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      return res.status(401).json({ error: 'Wrong email or password.' });
    respond(res, 200, user);
  } catch (e) { next(e); }
});

router.post('/google', async (req, res, next) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId)
      return res.status(400).json({ error: 'Google sign-in is not set up on the server (GOOGLE_CLIENT_ID is missing).' });
    const credential = String(req.body.credential || '');
    if (!credential) return res.status(400).json({ error: 'Google credential is required.' });

    let payload;
    try {
      const ticket = await new OAuth2Client(clientId).verifyIdToken({ idToken: credential, audience: clientId });
      payload = ticket.getPayload();
    } catch (e) {
      return res.status(401).json({ error: 'Google sign-in could not be verified.' });
    }
    if (!payload || !payload.email || payload.email_verified === false)
      return res.status(401).json({ error: 'Google account email is not verified.' });

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ email });
    if (!user) {
      // random password hash: this account signs in with Google
      const passwordHash = await bcrypt.hash(require('crypto').randomBytes(24).toString('hex'), 10);
      user = await User.create({ name: payload.name || email.split('@')[0], email, passwordHash, googleId: payload.sub });
    } else if (!user.googleId) {
      user.googleId = payload.sub;
      await user.save();
    }
    respond(res, 200, user);
  } catch (e) { next(e); }
});

router.get('/me', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ error: 'Account no longer exists. Please log in again.' });
    res.json({ user: publicUser(user) });
  } catch (e) { next(e); }
});

module.exports = router;
