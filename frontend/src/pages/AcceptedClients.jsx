// src/components/AcceptedClients.jsx

import React, { useEffect, useState } from 'react';

const AcceptedClients = ({ apartmentId, token }) => {
    console.log('hi')
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/users/apartments/${apartmentId}/accepted-clients/`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        setClients(data);
        console.log("Fetched clients data:", data);
setClients(Array.isArray(data) ? data : data.results || []);

      } catch (err) {
        setError(err.message || 'حدث خطأ أثناء جلب البيانات');
      } finally {
        setLoading(false);
      }
    };

    fetchClients();
  }, [apartmentId, token]);

  if (loading) return <div>جاري تحميل بيانات العملاء...</div>;
  if (error) return <div style={{ color: 'red' }}>خطأ: {error}</div>;
  if (clients.length === 0) return <div>لا يوجد عملاء تم قبول عروضهم بعد.</div>;
    // const data = await response.json();
    // setClients(data.results);  // بدل setClients(data)
console.log("Clients in render:", clients);
  return (
    <div>
      <h2>العملاء المقبولون لشقة رقم {apartmentId}</h2>
      <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th>اسم العميل</th>
            <th>رقم الهاتف</th>
            <th>خطة الاشتراك</th>
            <th>تاريخ القبول</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client, index) => (
            <tr key={index}>
              <td>{client.client_name || 'غير معروف'}</td>
              <td>{client.client_phone}</td>
              <td>{client.subscription_plan}</td>
              <td>{new Date(client.accepted_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AcceptedClients;
