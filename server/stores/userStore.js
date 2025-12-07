// stores/userStore.js
const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const { nanoid } = require('nanoid');
const path = require('path');

const file = path.join(__dirname, 'db.json');
const adapter = new JSONFile(file);

// Provide default data to Low constructor to avoid "missing default data" error
const defaultData = { users: [] };
const db = new Low(adapter, defaultData);

async function init() {
  await db.read();
  // ensure structure exists (in case file was empty)
  db.data ||= { users: [] };
  await db.write();
}

async function createUser({ name, email, passwordHash, verified = false }) {
  await db.read();
  const exists = db.data.users.find(u => u.email === email);
  if (exists) throw new Error('Email exists');
  const user = { id: nanoid(), name, email, passwordHash, verified, createdAt: Date.now() };
  db.data.users.push(user);
  await db.write();
  return user;
}

async function findUserByEmail(email) {
  await db.read();
  return db.data.users.find(u => u.email === email);
}

async function findUserById(id) {
  await db.read();
  return db.data.users.find(u => u.id === id);
}

async function setVerified(id) {
  await db.read();
  const u = db.data.users.find(x => x.id === id);
  if (!u) throw new Error('User not found');
  u.verified = true;
  await db.write();
  return u;
}

async function setResetToken(email, token, ttlSeconds = 60 * 60) {
  await db.read();
  const u = db.data.users.find(x => x.email === email);
  if (!u) throw new Error('User not found');
  u.resetToken = token;
  u.resetTokenExpires = Date.now() + ttlSeconds * 1000;
  await db.write();
  return u;
}

async function clearResetToken(id) {
  await db.read();
  const u = db.data.users.find(x => x.id === id);
  if (!u) throw new Error('User not found');
  delete u.resetToken;
  delete u.resetTokenExpires;
  await db.write();
  return u;
}

async function updatePassword(id, newPasswordHash) {
  await db.read();
  const u = db.data.users.find(x => x.id === id);
  if (!u) throw new Error('User not found');
  u.passwordHash = newPasswordHash;
  await db.write();
  return u;
}

module.exports = {
  init,
  createUser,
  findUserByEmail,
  findUserById,
  setVerified,
  setResetToken,
  clearResetToken,
  updatePassword,
};
