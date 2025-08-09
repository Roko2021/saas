// src/components/Layout.jsx
import React from 'react';
import Navbar from './Navbar'; // تأكد من وجود Navbar.jsx أيضا في نفس المجلد

const Layout = ({ children, setAccessToken }) => {
  return (
    <div>
      <Navbar setAccessToken={setAccessToken} />
      <main>{children}</main>
    </div>
  );
};

export default Layout;
