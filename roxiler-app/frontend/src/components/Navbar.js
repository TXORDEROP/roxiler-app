import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">Roxiler Store Ratings</div>
      <div className="navbar-links">
        {!user && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
          </>
        )}
        {user && user.role === 'admin' && (
          <>
            <Link to="/admin">Dashboard</Link>
            <Link to="/admin/users">Users</Link>
            <Link to="/admin/stores">Stores</Link>
          </>
        )}
        {user && user.role === 'user' && <Link to="/stores">Stores</Link>}
        {user && user.role === 'store_owner' && <Link to="/owner">Dashboard</Link>}
        {user && <Link to="/update-password">Update Password</Link>}
        {user && (
          <span className="navbar-user">
            {user.name} ({user.role}) <button onClick={handleLogout}>Log out</button>
          </span>
        )}
      </div>
    </nav>
  );
}
