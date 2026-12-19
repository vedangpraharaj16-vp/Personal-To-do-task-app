import { NavLink, useNavigate } from 'react-router-dom';
import { CheckCheck, CalendarDays, CircleCheck, Clock3, LayoutDashboard, LogOut, Plus, Settings2, Sparkles, CircleDot } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/tasks', label: 'All tasks', icon: CheckCheck },
  { to: '/my-day', label: 'My day', icon: CalendarDays },
  { to: '/pending', label: 'Pending', icon: CircleDot },
  { to: '/completed', label: 'Completed', icon: CircleCheck },
  { to: '/overdue', label: 'Overdue', icon: Clock3 },
  { to: '/upcoming', label: 'Upcoming', icon: Sparkles }
];
export default function Sidebar({ onCreate, hideCreate = false }) {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  return <aside className="sidebar">
    <NavLink to="/" className="brand"><span className="brand-mark"><CheckCheck size={19}/></span><span>daymark<span className="brand-dot">.</span></span></NavLink>
    <button className="workspace-switch"><span className="workspace-avatar">{user?.name?.[0]?.toUpperCase()}</span><span className="workspace-info"><b>{user?.name?.split(' ')[0]}'s space</b><small>Personal workspace</small></span><span className="switch-dots">···</span></button>
    {!hideCreate && <button className="new-task" onClick={onCreate}><Plus size={17}/><span>New task</span><kbd>N</kbd></button>}
    <div className="nav-label">WORKSPACE</div>
    <nav className="nav-links">{links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={17} strokeWidth={1.8}/><span>{label}</span></NavLink>)}</nav>
    <div className="sidebar-bottom"><NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Settings2 size={17}/><span>Settings</span></NavLink><button className="profile-chip" onClick={async () => { await logout(); navigate('/login'); }}><span className="avatar">{user?.name?.[0]?.toUpperCase()}</span><span className="profile-meta"><b>{user?.name}</b><small>{user?.email}</small></span><LogOut size={16} className="logout-icon"/></button></div>
  </aside>;
}
