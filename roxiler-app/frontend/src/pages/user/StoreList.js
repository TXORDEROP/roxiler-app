import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import StarRating from '../../components/StarRating';

export default function StoreList() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ sortBy: 'name', order: 'asc' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function fetchStores() {
    try {
      const params = { ...filters, ...sort };
      Object.keys(params).forEach((k) => { if (!params[k]) delete params[k]; });
      const { data } = await api.get('/stores', { params });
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

  async function handleRate(storeId, rating) {
    setError('');
    setMessage('');
    try {
      await api.post(`/stores/${storeId}/rating`, { rating });
      setMessage('Rating saved.');
      fetchStores();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit rating.');
    }
  }

  return (
    <div className="page-container">
      <h2>Browse Stores</h2>
      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}
      <form className="filter-bar" onSubmit={(e) => { e.preventDefault(); fetchStores(); }}>
        <input placeholder="Search by name" value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
        <input placeholder="Search by address" value={filters.address}
          onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
        <button type="submit">Search</button>
      </form>
      <div className="sort-bar">
        Sort by:
        <button onClick={() => toggleSort('name')}>Name</button>
        <button onClick={() => toggleSort('rating')}>Overall Rating</button>
      </div>
      <div className="store-grid">
        {stores.map((s) => (
          <div key={s.id} className="store-card">
            <h3>{s.name}</h3>
            <p>{s.address}</p>
            <p>Overall Rating: {s.overallRating != null ? `${s.overallRating} ★` : 'No ratings yet'}</p>
            <p>Your Rating: <StarRating value={s.myRating} readOnly /></p>
            <p>{s.myRating ? 'Modify your rating:' : 'Submit a rating:'}</p>
            <StarRating value={s.myRating} onChange={(n) => handleRate(s.id, n)} />
          </div>
        ))}
        {stores.length === 0 && <p>No stores found.</p>}
      </div>
    </div>
  );
}
