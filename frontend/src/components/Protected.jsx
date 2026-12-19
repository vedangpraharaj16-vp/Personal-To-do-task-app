import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export function Protected() { const { user, loading } = useAuth(); return loading ? <div className="loading-screen"><span className="spinner"/>Loading your workspace…</div> : user ? <Outlet/> : <Navigate to="/login" replace/>; }
export function GuestOnly() { const { user, loading } = useAuth(); return loading ? <div className="loading-screen"><span className="spinner"/>Loading…</div> : user ? <Navigate to="/" replace/> : <Outlet/>; }
