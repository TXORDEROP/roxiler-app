import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/owner/dashboard')
      .then(({ data }) => setData(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard.'));
  }, []);

  return (
    <div className="page-container">
      <h2>Store Owner Dashboard</h2>
      {error && <div className="error-banner">{error}</div>}
      {data && !data.store && <p>No store is currently linked to your account. Contact an administrator.</p>}
      {data && data.store && (
        <>
          <h3>{data.store.name}</h3>
          <p>Average Rating: {data.averageRating != null ? `${data.averageRating} ★` : 'No ratings yet'}</p>
          <h4>Users Who Rated This Store</h4>
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Rating</th></tr>
            </thead>
            <tbody>
              {data.raters.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{r.email}</td>
                  <td>{r.rating} ★</td>
                </tr>
              ))}
              {data.raters.length === 0 && <tr><td colSpan="3">No ratings yet.</td></tr>}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
