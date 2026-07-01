import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sort, setSort] = useState({ sortBy: 'name', order: 'asc' });
  const [error, setError] = useState('');

  async function fetchStores() {
    try {
      const params = { ...filters, ...sort };
      Object.keys(params).forEach((k) => { if (!params[k]) delete params[k]; });
      const { data } = await api.get('/admin/stores', { params });
      setStores(data.stores);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load stores.');
    }
  }

  useEffect(() => { fetchStores(); /* eslint-disable-next-line */ }, [sort]);

  function toggleSort(field) {
    setSort((prev) => ({
      sortBy: field,
      order: prev.sortBy === field && prev.order === 'asc' ? 'desc' : 'asc'
    }));
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Stores</h2>
        <Link to="/admin/stores/new" className="btn-link">+ Add Store</Link>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <form className="filter-bar" onSubmit={(e) => { e.preventDefault(); fetchStores(); }}>
        <input placeholder="Filter by name" value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <input placeholder="Filter by email" value={filters.email}
          onChange={(e) => setFilters({ ...filters, email: e.target.value })} />
        <input placeholder="Filter by address" value={filters.address}
          onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
        <button type="submit">Apply</button>
      </form>
      <table className="data-table">
        <thead>
          <tr>
            <th onClick={() => toggleSort('name')}>Name</th>
            <th onClick={() => toggleSort('email')}>Email</th>
            <th onClick={() => toggleSort('address')}>Address</th>
            <th onClick={() => toggleSort('rating')}>Rating</th>
          </tr>
        </thead>
        <tbody>
          {stores.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.email}</td>
              <td>{s.address}</td>
              <td>{s.rating != null ? `${s.rating} ★ (${s.ratingCount})` : 'No ratings'}</td>
            </tr>
          ))}
          {stores.length === 0 && <tr><td colSpan="4">No stores found.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
