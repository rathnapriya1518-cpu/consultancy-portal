import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'admin': return '/admin';
      case 'hr': return '/hr';
      case 'student': return '/student';
      default: return '/';
    }
  };

  return (
    <nav style={{ backgroundColor: 'var(--white)', borderBottom: '1px solid var(--border-color)', padding: '1rem 0' }}>
      <div className="container flex items-center justify-between">
        <Link to={getDashboardLink()} style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
          ConsultancyPortal
        </Link>
        
        {user ? (
          <div className="flex items-center gap-4">
            <span className="badge badge-blue">Role: {user.role}</span>
            <div className="flex items-center gap-2">
              <UserIcon size={18} />
              <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>{user.name}</span>
            </div>
            <button onClick={handleLogout} className="btn btn-outline flex items-center gap-2">
              <LogOut size={16} />
              Logout
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Link to="/login" className="btn btn-outline btn-sm">Sign In</Link>
            <Link to="/login" className="btn btn-primary btn-sm">Recruiter Portal</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
