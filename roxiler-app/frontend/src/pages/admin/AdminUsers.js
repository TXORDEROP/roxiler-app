import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, setSort] = useState({ sortBy: 'name', order: 'asc' });
  const [error, setError] = useState('');

  async function fetchUsers() {
    try {
      const params = { ...filters, ...sort };
      Object.keys(params).forEach((k) => { if (!params[k]) delete params[k]; });
      const { data } = await api.get('/admin/users', { params });
      setUsers(data.users);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users.');
    }
  }

  useEffect(() => { fetchUsers(); /* eslint-disable-next-line */ }, [sort]);

  function toggleSort(field) {
    setSort((prev) => ({
      sortBy: field,
      order: prev.sortBy === field && prev.order === 'asc' ? 'desc' : 'asc'
    }));
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Users</h2>
        <Link to="/admin/users/new" className="btn-link">+ Add User</Link>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <form className="filter-bar" onSubmit={(e) => { e.preventDefault(); fetchUsers(); }}>
        <input placeholder="Filter by name" value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <input placeholder="Filter by email" value={filters.email}
          onChange={(e) => setFilters({ ...filters, email: e.target.value })} />
        <input placeholder="Filter by address" value={filters.address}
          onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
        <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}>
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="user">Normal User</option>
          <option value="store_owner">Store Owner</option>
        </select>
        <button type="submit">Apply</button>
      </form>
      <table className="data-table">
        <thead>
          <tr>
            <th onClick={() => toggleSort('name')}>Name</th>
            <th onClick={() => toggleSort('email')}>Email</th>
            <th onClick={() => toggleSort('address')}>Address</th>
            <th onClick={() => toggleSort('role')}>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td><Link to={`/admin/users/${u.id}`}>{u.name}</Link></td>
              <td>{u.email}</td>
              <td>{u.address}</td>
              <td>{u.role}{u.role === 'store_owner' && u.ownerRating ? ` (${u.ownerRating}★)` : ''}</td>
            </tr>
          ))}
          {users.length === 0 && <tr><td colSpan="4">No users found.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
