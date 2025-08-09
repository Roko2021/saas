import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const logoutUser = async () => {
      const refreshToken = localStorage.getItem('refresh_token');
      const accessToken = localStorage.getItem('access_token');

      if (!refreshToken) {
        // إذا لم يوجد refresh token نعيد التوجيه مباشرة
        navigate('/login');
        return;
      }

      try {
        const response = await fetch('http://127.0.0.1:8000/api/users/logout/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ refresh: refreshToken })
        });

        if (response.status === 205) {
          // مسح التوكنات من التخزين المحلي بعد نجاح logout
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          // مثال في React بعد logout API call ناجح
          localStorage.removeItem('token');
          setToken(null);
          setCurrentUser(null);
          // أو حسب الطريقة التي تدير بها حالة المستخدم

          alert('تم تسجيل الخروج بنجاح');
          navigate('/login'); // إعادة توجيه لصفحة تسجيل الدخول
        } else {
          alert('فشل تسجيل الخروج، حاول مرة أخرى');
          navigate('/'); // توجيه لصفحة رئيسية أو حسب اختيارك
        }
      } catch (error) {
        console.error('Error during logout:', error);
        alert('حدث خطأ أثناء تسجيل الخروج');
        navigate('/login');
      }
    };

    logoutUser();
  }, [navigate]);

  return (
    <div>
      <h2>جاري تسجيل الخروج...</h2>
    </div>
  );
};

export default Logout;
