const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { validateUserPayload, validateName, validateAddress, validateEmail } = require('../utils/validators');

const SORTABLE_USER_FIELDS = ['name', 'email', 'address', 'role', 'created_at'];
const SORTABLE_STORE_FIELDS = ['name', 'email', 'address', 'rating', 'created_at'];

function sanitizeSort(field, allowed, fallback) {
  return allowed.includes(field) ? field : fallback;
}

function sanitizeOrder(order) {
  return order && order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
}

async function dashboard(req, res) {
  try {
    const [[{ totalUsers }]] = await pool.query('SELECT COUNT(*) AS totalUsers FROM users');
    const [[{ totalStores }]] = await pool.query('SELECT COUNT(*) AS totalStores FROM stores');
    const [[{ totalRatings }]] = await pool.query('SELECT COUNT(*) AS totalRatings FROM ratings');
    return res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    console.error('dashboard error:', err);
    return res.status(500).json({ message: 'Failed to load dashboard stats.' });
  }
}

// Admin creates a user with any role (admin, user, store_owner)
async function createUser(req, res) {
  try {
    const { name, email, address, password, role } = req.body;
    const errors = validateUserPayload({ name, email, address, password });
    if (!['admin', 'user', 'store_owner'].includes(role)) {
      errors.role = 'Role must be one of admin, user, store_owner.';
    }
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Validation failed.', errors });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'A user with this email already exists.' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashed, address, role]
    );

    return res.status(201).json({
      message: 'User created successfully.',
      user: { id: result.insertId, name, email, address, role }
    });
  } catch (err) {
    console.error('createUser error:', err);
    return res.status(500).json({ message: 'Failed to create user.' });
  }
}

// List normal + admin (and optionally store_owner) users with filters + sort
async function listUsers(req, res) {
  try {
    const { name, email, address, role, sortBy, order } = req.query;
    const clauses = [];
    const params = [];

    if (name) { clauses.push('name LIKE ?'); params.push(`%${name}%`); }
    if (email) { clauses.push('email LIKE ?'); params.push(`%${email}%`); }
    if (address) { clauses.push('address LIKE ?'); params.push(`%${address}%`); }
    if (role) { clauses.push('role = ?'); params.push(role); }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const sortField = sanitizeSort(sortBy, SORTABLE_USER_FIELDS, 'name');
    const sortOrder = sanitizeOrder(order);

    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
              (SELECT ROUND(AVG(r.rating), 2) FROM ratings r
                 JOIN stores s ON s.id = r.store_id WHERE s.owner_id = u.id) AS ownerRating
       FROM users u
       ${where}
       ORDER BY ${sortField} ${sortOrder}`,
      params
    );

    return res.json({ users: rows });
  } catch (err) {
    console.error('listUsers error:', err);
    return res.status(500).json({ message: 'Failed to fetch users.' });
  }
}

async function getUserDetail(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
              (SELECT ROUND(AVG(r.rating), 2) FROM ratings r
                 JOIN stores s ON s.id = r.store_id WHERE s.owner_id = u.id) AS ownerRating
       FROM users u WHERE u.id = ?`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'User not found.' });
    return res.json({ user: rows[0] });
  } catch (err) {
    console.error('getUserDetail error:', err);
    return res.status(500).json({ message: 'Failed to fetch user.' });
  }
}

// Create a store, optionally linked to a store_owner user
async function createStore(req, res) {
  try {
    const { name, email, address, ownerId } = req.body;
    const errors = {};
    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    const addrErr = validateAddress(address);
    if (nameErr) errors.name = nameErr;
    if (emailErr) errors.email = emailErr;
    if (addrErr) errors.address = addrErr;
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Validation failed.', errors });
    }

    let resolvedOwnerId = null;
    if (ownerId) {
      const [ownerRows] = await pool.query('SELECT id, role FROM users WHERE id = ?', [ownerId]);
      if (ownerRows.length === 0) {
        return res.status(400).json({ message: 'Selected store owner does not exist.' });
      }
      if (ownerRows[0].role !== 'store_owner') {
        return res.status(400).json({ message: 'Selected user is not a store owner.' });
      }
      resolvedOwnerId = ownerId;
    }

    const [result] = await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address, resolvedOwnerId]
    );

    return res.status(201).json({
      message: 'Store created successfully.',
      store: { id: result.insertId, name, email, address, ownerId: resolvedOwnerId }
    });
  } catch (err) {
    console.error('createStore error:', err);
    return res.status(500).json({ message: 'Failed to create store.' });
  }
}

async function listStores(req, res) {
  try {
    const { name, email, address, sortBy, order } = req.query;
    const clauses = [];
    const params = [];

    if (name) { clauses.push('s.name LIKE ?'); params.push(`%${name}%`); }
    if (email) { clauses.push('s.email LIKE ?'); params.push(`%${email}%`); }
    if (address) { clauses.push('s.address LIKE ?'); params.push(`%${address}%`); }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const sortField = sanitizeSort(sortBy, SORTABLE_STORE_FIELDS, 'name');
    const sortOrder = sanitizeOrder(order);
    const orderClause = sortField === 'rating' ? `rating ${sortOrder}` : `s.${sortField} ${sortOrder}`;

    const [rows] = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
              ROUND(AVG(r.rating), 2) AS rating,
              COUNT(r.id) AS ratingCount
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
       GROUP BY s.id
       ORDER BY ${orderClause}`,
      params
    );

    return res.json({ stores: rows });
  } catch (err) {
    console.error('listStores error:', err);
    return res.status(500).json({ message: 'Failed to fetch stores.' });
  }
}

// Store owners not yet linked to a store, for the "add store" owner dropdown
async function listUnassignedOwners(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email FROM users u
       WHERE u.role = 'store_owner' AND u.id NOT IN (
         SELECT owner_id FROM stores WHERE owner_id IS NOT NULL
       )`
    );
    return res.json({ owners: rows });
  } catch (err) {
    console.error('listUnassignedOwners error:', err);
    return res.status(500).json({ message: 'Failed to fetch available store owners.' });
  }
}

module.exports = {
  dashboard,
  createUser,
  listUsers,
  getUserDetail,
  createStore,
  listStores,
  listUnassignedOwners
};
