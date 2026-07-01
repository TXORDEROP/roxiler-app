import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    try {
      await signup(form);
      navigate('/stores');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed.');
      setFieldErrors(err.response?.data?.errors || {});
    }
  }

  return (
    <div className="page-container narrow">
      <h2>Sign Up</h2>
      {error && <div className="error-banner">{error}</div>}
      <form onSubmit={handleSubmit} className="form">
        <label>Name (20-60 characters)
          <input required value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
          {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
        </label>
        <label>Email
          <input type="email" required value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
          {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
        </label>
        <label>Address (max 400 characters)
          <textarea required value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })} />
          {fieldErrors.address && <span className="field-error">{fieldErrors.address}</span>}
        </label>
        <label>Password (8-16 chars, 1 uppercase, 1 special char)
          <input type="password" required value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </label>
        <button type="submit">Sign Up</button>
      </form>
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </div>
  );
}
