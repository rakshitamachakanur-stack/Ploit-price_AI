import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const USERS_FILE = path.join(__dirname, '..', '..', 'data', 'users.json');

const TOKEN_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ensureUsersFile() {
  const dir = path.dirname(USERS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2), 'utf8');
  }
}

function readLocalUsers() {
  ensureUsersFile();
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users) {
  ensureUsersFile();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ ...payload, iat: Date.now(), exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString('base64url');
  const signature = crypto.createHmac('sha256', TOKEN_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
}

function verifyToken(token) {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, signature] = parts;
    const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(`${header}.${body}`).digest('base64url');
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (decoded.exp && Date.now() > decoded.exp) return null;
    return decoded;
  } catch {
    return null;
  }
}

function sanitizeUser(u) {
  return {
    id: u.id,
    name: u.name,
    storeName: u.storeName || u.store_name || '',
    email: u.email,
    city: u.city || 'India',
    role: u.role || 'merchant_admin'
  };
}

async function ensurePgUsersTable() {
  if (!db.isPostgres()) return false;
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        store_name VARCHAR(200) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        city VARCHAR(150) DEFAULT 'India',
        role VARCHAR(50) DEFAULT 'merchant_admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    return true;
  } catch {
    return false;
  }
}

async function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (await ensurePgUsersTable()) {
    const result = await db.query('SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1', [normalized]);
    if (result.rows && result.rows.length > 0) {
      return result.rows[0];
    }
    return null;
  }
  const users = readLocalUsers();
  return users.find(u => u.email.toLowerCase() === normalized) || null;
}

async function findUserById(id) {
  if (await ensurePgUsersTable()) {
    const result = await db.query('SELECT * FROM users WHERE id = $1 LIMIT 1', [Number(id)]);
    if (result.rows && result.rows.length > 0) {
      return result.rows[0];
    }
    return null;
  }
  const users = readLocalUsers();
  return users.find(u => String(u.id) === String(id)) || null;
}

async function createUser({ name, storeName, email, passwordHash, city }) {
  const normalized = email.trim().toLowerCase();
  if (await ensurePgUsersTable()) {
    const result = await db.query(
      'INSERT INTO users (name, store_name, email, password_hash, city, role) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [name, storeName, normalized, passwordHash, city || 'India', 'merchant_admin']
    );
    return result.rows[0];
  }
  const users = readLocalUsers();
  const newUser = {
    id: `user-${Date.now()}`,
    name,
    storeName,
    email: normalized,
    password_hash: passwordHash,
    city: city || 'India',
    role: 'merchant_admin',
    created_at: new Date().toISOString()
  };
  users.push(newUser);
  writeLocalUsers(users);
  return newUser;
}

export const authController = {
  login: async (req, res, next) => {
    try {
      const { email, password } = req.body || {};
      const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

      if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
        return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
      }
      if (!password || typeof password !== 'string') {
        return res.status(400).json({ success: false, error: 'Password is required.' });
      }

      const existing = await findUserByEmail(normalizedEmail);
      if (!existing) {
        return res.status(401).json({
          success: false,
          error: 'No account found with this email. Please create an account first.'
        });
      }

      if (!verifyPassword(password, existing.password_hash)) {
        return res.status(401).json({
          success: false,
          error: 'Incorrect password. Please try again.'
        });
      }

      const safeUser = sanitizeUser(existing);
      const token = signToken({ id: safeUser.id, email: safeUser.email, role: safeUser.role });

      res.json({
        success: true,
        message: 'Authentication successful',
        user: { ...safeUser, token }
      });
    } catch (err) {
      next(err);
    }
  },

  register: async (req, res, next) => {
    try {
      const { name, storeName, email, password, city } = req.body || {};
      const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
      const trimmedName = typeof name === 'string' ? name.trim() : '';
      const trimmedStore = typeof storeName === 'string' ? storeName.trim() : '';
      const trimmedCity = typeof city === 'string' ? city.trim() : '';

      if (!trimmedName) {
        return res.status(400).json({ success: false, error: 'Full name is required.' });
      }
      if (!trimmedStore) {
        return res.status(400).json({ success: false, error: 'Shop / business name is required.' });
      }
      if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
        return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
      }
      if (!password || typeof password !== 'string' || password.length < 6) {
        return res.status(400).json({ success: false, error: 'Password must be at least 6 characters long.' });
      }

      const existing = await findUserByEmail(normalizedEmail);
      if (existing) {
        return res.status(409).json({
          success: false,
          error: 'An account with this email already exists. Please sign in instead.'
        });
      }

      const passwordHash = hashPassword(password);
      const created = await createUser({
        name: trimmedName,
        storeName: trimmedStore,
        email: normalizedEmail,
        passwordHash,
        city: trimmedCity || 'India'
      });

      const safeUser = sanitizeUser(created);
      const token = signToken({ id: safeUser.id, email: safeUser.email, role: safeUser.role });

      res.status(201).json({
        success: true,
        message: 'Merchant account registered successfully',
        user: { ...safeUser, token }
      });
    } catch (err) {
      next(err);
    }
  },

  getProfile: async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      const decoded = verifyToken(token);

      if (!decoded) {
        return res.status(401).json({ success: false, error: 'Authentication required. Please sign in.' });
      }

      const existing = await findUserById(decoded.id);
      if (!existing) {
        return res.status(401).json({ success: false, error: 'Session expired or user no longer exists.' });
      }

      res.json({
        success: true,
        user: sanitizeUser(existing)
      });
    } catch (err) {
      next(err);
    }
  }
};
