// routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const { signAccess, signRefresh, signVerify, signReset, verifyToken } = require('../utils/tokens');
const userStore = require('../stores/userStore');
const { sendMail } = require('../services/mailer');

const router = express.Router();

(async () => {
  await userStore.init();
})();

// Signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing fields' });
    if (password.length < 8) return res.status(400).json({ message: 'Password too short (min 8)' });

    const hash = await bcrypt.hash(password, 12);
    const user = await userStore.createUser({ name, email, passwordHash: hash, verified: false });

    const vtoken = signVerify(user.id);
    const verifyUrl = `${process.env.BASE_URL || 'http://localhost:5173'}/verify?token=${vtoken}`;
    await sendMail({
      to: user.email,
      subject: 'Verify your account',
      text: `Click to verify: ${verifyUrl}`,
      html: `<p>Click the link to verify your account:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
    });

    return res.json({ message: 'Signup OK — verification email sent', user: { id: user.id, email: user.email } });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// Verify email (POST with token)
router.post('/verify', async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ message: 'Missing token' });

    const payload = verifyToken(token, process.env.JWT_VERIFY_SECRET);
    await userStore.setVerified(payload.sub);
    return res.json({ message: 'Email verified' });
  } catch (err) {
    return res.status(400).json({ message: 'Invalid or expired token' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const u = await userStore.findUserByEmail(email);
    if (!u) return res.status(400).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, u.passwordHash);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
    if (!u.verified) return res.status(403).json({ message: 'Email not verified' });

    const access = signAccess(u.id);
    const refresh = signRefresh(u.id);

    res.cookie('refresh_token', refresh, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({ accessToken: access, user: { id: u.id, name: u.name, email: u.email } });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// Refresh access token
router.post('/refresh', (req, res) => {
  try {
    const token = req.cookies.refresh_token;
    if (!token) return res.status(401).json({ message: 'No token' });
    const payload = verifyToken(token, process.env.JWT_REFRESH_SECRET);
    const access = signAccess(payload.sub);
    return res.json({ accessToken: access });
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie('refresh_token');
  return res.json({ message: 'Logged out' });
});

// Forgot password (send reset email)
router.post('/forgot', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Missing email' });
    const u = await userStore.findUserByEmail(email);
    if (!u) return res.status(200).json({ message: 'If the email exists, you will receive reset instructions' });

    const rtoken = signReset(u.id);
    await userStore.setResetToken(email, rtoken, 60 * 60);

    const resetUrl = `${process.env.BASE_URL || 'http://localhost:5173'}/reset-password?token=${rtoken}`;
    await sendMail({
      to: email,
      subject: 'Password reset',
      text: `Click to reset your password: ${resetUrl}`,
      html: `<p>Click the link to reset your password (valid 1 hour):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
    });

    return res.json({ message: 'If the email exists, you will receive reset instructions' });
  } catch (err) {
    return res.status(400).json({ message: 'Failed to process' });
  }
});

// Reset password
router.post('/reset', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ message: 'Missing fields' });
    const payload = verifyToken(token, process.env.JWT_RESET_SECRET);
    const user = await userStore.findUserById(payload.sub);
    if (!user) return res.status(400).json({ message: 'Invalid token' });
    if (!user.resetToken || user.resetToken !== token || Date.now() > user.resetTokenExpires) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    const hash = await bcrypt.hash(newPassword, 12);
    await userStore.updatePassword(user.id, hash);
    await userStore.clearResetToken(user.id);
    return res.json({ message: 'Password reset OK' });
  } catch (err) {
    return res.status(400).json({ message: 'Invalid or expired token' });
  }
});

module.exports = router;
