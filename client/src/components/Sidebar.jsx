import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  ClipboardList, 
  User as UserIcon, 
  LogOut,
  Settings
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = {
    admin: [
      { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/admin/hrs', icon: Users, label: 'HR Managers' },
      { path: '/admin/students', icon: Users, label: 'Job Seekers' },
      { path: '/admin/jobs', icon: Briefcase, label: 'All Jobs' },
      { path: '/admin/apps', icon: ClipboardList, label: 'Applications' },
    ],
    hr: [
      { path: '/hr', icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/hr/my-jobs', icon: Briefcase, label: 'My Postings' },
    ],
    student: [
      { path: '/student', icon: LayoutDashboard, label: 'Browse Jobs' },
      { path: '/student/applications', icon: ClipboardList, label: 'My Applications' },
      { path: '/student/profile', icon: UserIcon, label: 'My Profile' },
    ]
  };

  const items = menuItems[user.role] || [];

  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar-logo">
        JobPortal
      </Link>
      
      <nav className="sidebar-nav">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</p>
            <p style={{ fontSize: '0.75rem', opacity: 0.7, textTransform: 'capitalize' }}>{user.role}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="btn btn-outline" style={{ width: '100%', color: 'white', borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(255,255,255,0.05)' }}>
          <LogOut size={18} style={{ marginRight: '0.5rem' }} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
