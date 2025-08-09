import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode'; // صححت الاستيراد إلى الاسم الصحيح

import Login from './pages/login';
import Register from './pages/Register';
import Apartments from './pages/Apartments';
import ApartmentDetail from './pages/ApartmentDetail';
import MyApartments from './components/MyApartments';
import ApartmentEdit from './components/ApartmentEdit';
import Layout from './pages/Layout';
import AcceptedClientsWrapper from './pages/AcceptedClientsWrapper';

function App() {
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      setAccessToken(token);
      try {
        const decoded = jwtDecode(token);
        if (decoded && (decoded.user_id || decoded.user_id === 0)) {
          setCurrentUser(decoded.user_id);
        } else if (decoded && decoded.username) {
          setCurrentUser(decoded.username);
        } else {
          setCurrentUser(null);
        }
      } catch (error) {
        console.error('Error decoding token:', error);
        setCurrentUser(null);
      }
    }
    setLoading(false);
  }, []);

  if (loading) {
    return <div>...جاري التحميل</div>;
  }

  return (
    <Router>
      <Routes>
        {/* صفحات غير محمية: تسجيل الدخول والتسجيل */}
        <Route path="/login" element={<Login setAccessToken={setAccessToken} />} />
        <Route path="/register" element={<Register />} />

        {/* باقي الصفحات محمية تحت Layout */}
        <Route
          path="/*"
          element={
            accessToken && currentUser !== null ? (
              <Layout setAccessToken={setAccessToken}>
                <Routes>
                  <Route
                    path="apartments"
                    element={<Apartments token={accessToken} currentUser={currentUser} />}
                  />
                  <Route
                    path="apartments/:id"
                    element={<ApartmentDetail token={accessToken} currentUser={currentUser} />}
                  />
                  <Route
                    path="my-apartments"
                    element={<MyApartments token={accessToken} currentUser={currentUser} />}
                  />
                  <Route
                    path="apartments/edit/:id"
                    element={<ApartmentEdit token={accessToken} currentUser={currentUser} />}
                  />
                  <Route
                    path="accepted-clients/:apartmentId"
                    element={<AcceptedClientsWrapper token={accessToken} />}
                  />
                  <Route path="/" element={<Navigate to="/apartments" />} />
                </Routes>
              </Layout>
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
