import React, { useState } from 'react';
import api from '../api/axios';

export default function UpdatePassword() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await api.put('/auth/password', form);
      setMessage(data.message);
      setForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update password.');
    }
  }

  return (
    <div className="page-container narrow">
      <h2>Update Password</h2>
      {message && <div className="success-banner">{message}</div>}
      {error && <div className="error-banner">{error}</div>}
      <form onSubmit={handleSubmit} className="form">
        <label>Current Password
          <input type="password" required value={form.currentPassword}
            onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
        </label>
        <label>New Password (8-16 chars, 1 uppercase, 1 special char)
          <input type="password" required value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
        </label>
        <button type="submit">Update Password</button>
      </form>
    </div>
  );
}
