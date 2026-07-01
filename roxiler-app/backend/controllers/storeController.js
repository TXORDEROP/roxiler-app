const pool = require('../config/db');
const { validateRating } = require('../utils/validators');

// Normal user: list all stores with search + their own submitted rating
async function listStoresForUser(req, res) {
  try {
    const { name, address, sortBy, order } = req.query;
    const clauses = [];
    const params = [req.user.id];

    if (name) { clauses.push('s.name LIKE ?'); params.push(`%${name}%`); }
    if (address) { clauses.push('s.address LIKE ?'); params.push(`%${address}%`); }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const sortableFields = ['name', 'address', 'rating'];
    const sortField = sortableFields.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order && order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    const orderClause = sortField === 'rating' ? `overallRating ${sortOrder}` : `s.${sortField} ${sortOrder}`;

    const [rows] = await pool.query(
      `SELECT s.id, s.name, s.address,
              ROUND(AVG(r.rating), 2) AS overallRating,
              MAX(CASE WHEN r.user_id = ? THEN r.rating END) AS myRating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
       GROUP BY s.id
       ORDER BY ${orderClause}`,
      params
    );

    return res.json({ stores: rows });
  } catch (err) {
    console.error('listStoresForUser error:', err);
    return res.status(500).json({ message: 'Failed to fetch stores.' });
  }
}

// Submit or modify a rating (upsert)
async function submitRating(req, res) {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;

    const ratingErr = validateRating(rating);
    if (ratingErr) return res.status(400).json({ message: ratingErr });

    const [storeRows] = await pool.query('SELECT id FROM stores WHERE id = ?', [storeId]);
    if (storeRows.length === 0) return res.status(404).json({ message: 'Store not found.' });

    await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating)`,
      [req.user.id, storeId, rating]
    );

    return res.json({ message: 'Rating submitted successfully.' });
  } catch (err) {
    console.error('submitRating error:', err);
    return res.status(500).json({ message: 'Failed to submit rating.' });
  }
}

// Store owner dashboard: raters list + average rating for their store
async function ownerDashboard(req, res) {
  try {
    const [storeRows] = await pool.query('SELECT id, name FROM stores WHERE owner_id = ?', [req.user.id]);
    if (storeRows.length === 0) {
      return res.json({ store: null, averageRating: null, raters: [] });
    }
    const store = storeRows[0];

    const [[{ averageRating }]] = await pool.query(
      'SELECT ROUND(AVG(rating), 2) AS averageRating FROM ratings WHERE store_id = ?',
      [store.id]
    );

    const [raters] = await pool.query(
      `SELECT u.id, u.name, u.email, r.rating, r.updated_at
       FROM ratings r JOIN users u ON u.id = r.user_id
       WHERE r.store_id = ?
       ORDER BY r.updated_at DESC`,
      [store.id]
    );

    return res.json({ store, averageRating, raters });
  } catch (err) {
    console.error('ownerDashboard error:', err);
    return res.status(500).json({ message: 'Failed to fetch owner dashboard.' });
  }
}

module.exports = { listStoresForUser, submitRating, ownerDashboard };
