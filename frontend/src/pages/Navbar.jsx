import React from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Navbar = ({ setAccessToken }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // حذف التوكنات عند تسجيل الخروج
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setAccessToken(null);
    navigate('/login');
  };

  return (
    <nav style={{ padding: '10px', borderBottom: '1px solid #ccc' }}>
      <Link to="/apartments" style={{ marginRight: '15px' }}>الشقق</Link>
      <Link to="/my-apartments" style={{ marginRight: '15px' }}>شقتي</Link>

      <button onClick={handleLogout} style={{ float: 'right' }}>
        تسجيل خروج
      </button>
    </nav>
  );
};

export default Navbar;
