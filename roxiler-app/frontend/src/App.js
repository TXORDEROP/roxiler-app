import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import { useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Signup from './pages/Signup';
import UpdatePassword from './pages/UpdatePassword';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import AdminAddUser from './pages/admin/AdminAddUser';
import AdminStores from './pages/admin/AdminStores';
import AdminAddStore from './pages/admin/AdminAddStore';

import StoreList from './pages/user/StoreList';
import OwnerDashboard from './pages/owner/OwnerDashboard';

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'store_owner') return <Navigate to="/owner" replace />;
  return <Navigate to="/stores" replace />;
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/update-password" element={
          <PrivateRoute><UpdatePassword /></PrivateRoute>
        } />

        <Route path="/admin" element={
          <PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>
        } />
        <Route path="/admin/users" element={
          <PrivateRoute roles={['admin']}><AdminUsers /></PrivateRoute>
        } />
        <Route path="/admin/users/new" element={
          <PrivateRoute roles={['admin']}><AdminAddUser /></PrivateRoute>
        } />
        <Route path="/admin/users/:id" element={
          <PrivateRoute roles={['admin']}><AdminUserDetail /></PrivateRoute>
        } />
        <Route path="/admin/stores" element={
          <PrivateRoute roles={['admin']}><AdminStores /></PrivateRoute>
        } />
        <Route path="/admin/stores/new" element={
          <PrivateRoute roles={['admin']}><AdminAddStore /></PrivateRoute>
        } />

        <Route path="/stores" element={
          <PrivateRoute roles={['user']}><StoreList /></PrivateRoute>
        } />

        <Route path="/owner" element={
          <PrivateRoute roles={['store_owner']}><OwnerDashboard /></PrivateRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
