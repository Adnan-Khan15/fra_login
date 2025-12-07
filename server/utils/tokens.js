// utils/tokens.js
const jwt = require('jsonwebtoken');

function signAccess(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
}

function signRefresh(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
}

function signVerify(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_VERIFY_SECRET, { expiresIn: '1d' });
}

function signReset(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_RESET_SECRET, { expiresIn: '1h' });
}

function verifyToken(token, secret) {
  return jwt.verify(token, secret);
}

module.exports = { signAccess, signRefresh, signVerify, signReset, verifyToken };
