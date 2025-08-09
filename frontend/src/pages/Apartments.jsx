import React, { useEffect, useState } from 'react';
import ApartmentsList from '../components/ApartmentsList';
import { jwtDecode } from 'jwt-decode';  // استيراد صحيح حسب توثيق المكتبة

function Apartments() {
  const [token, setToken] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const tokenFromStorage = localStorage.getItem('access_token');
    setToken(tokenFromStorage);

    if (tokenFromStorage) {
      const decoded = jwtDecode(tokenFromStorage);  // استخدم jwtDecode وليس jwt_decode
      setCurrentUser(decoded.username || decoded.user_id);
    }
  }, []);

  if (!token) return <p>...جاري التحميل أو يرجى تسجيل الدخول</p>;

  return (
    <div>
      <h1>صفحة الشقق</h1>
      <ApartmentsList token={token} currentUser={currentUser} />
    </div>
  );
}

export default Apartments;
