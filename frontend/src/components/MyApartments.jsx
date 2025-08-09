import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const MyApartments = ({ token, currentUser }) => {
  const [apartments, setApartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchMyApartments = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/users/my-apartments/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApartments(res.data);
    } catch (error) {
      console.error('Failed to fetch my apartments:', error);
      setError('فشل في تحميل الشقق الخاصة بك. حاول لاحقًا.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف الشقة؟')) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/users/apartments/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchMyApartments();
    } catch (error) {
      console.error('Error deleting apartment:', error);
      alert('حدث خطأ أثناء حذف الشقة، حاول مرة أخرى.');
    }
  };

  useEffect(() => {
    if (token) {
      fetchMyApartments();
    }
  }, [token]);

  if (loading) return <div style={styles.loading}>جاري التحميل...</div>;
  if (error) return <div style={styles.error}>{error}</div>;
  if (apartments.length === 0) return <div style={styles.empty}>لا يوجد لديك شقق حالياً.</div>;

  const filteredApartments = apartments.filter(
    (apt) => apt.owner && Number(apt.owner.id) === Number(currentUser)
  );

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>الشقق الخاصة بي</h2>
        <button 
          onClick={() => navigate('/apartments/create')}
          style={styles.addButton}
        >
          إضافة شقة جديدة
        </button>
      </div>

      <div style={styles.apartmentsList}>
        {filteredApartments.map((apt) => (
          <div key={apt.id} style={styles.apartmentCard}>
            <div style={styles.apartmentHeader}>
              <h3 style={styles.apartmentTitle}>{apt.title}</h3>
              <span style={styles.availability}>
                {apt.is_available ? 'متاحة' : 'غير متاحة'}
              </span>
            </div>
            
            <div style={styles.apartmentDetails}>
              <p style={styles.detailItem}>
                <span style={styles.detailLabel}>العنوان:</span> {apt.address}
              </p>
              <p style={styles.detailItem}>
                <span style={styles.detailLabel}>السعر:</span> {apt.price} ر.س
              </p>
              <p style={styles.detailItem}>
                <span style={styles.detailLabel}>نوع العملية:</span> {apt.operation_type}
              </p>
            </div>

            <div style={styles.actions}>
              <button
                onClick={() => navigate(`/apartments/${apt.id}`)}
                style={styles.viewButton}
              >
                عرض التفاصيل
              </button>
              <button
                onClick={() => navigate(`/apartments/edit/${apt.id}`)}
                style={styles.editButton}
              >
                تعديل
              </button>
              <button
                onClick={() => handleDelete(apt.id)}
                style={styles.deleteButton}
              >
                حذف
              </button>
            </div>
          </div>
        ))}
        
        {filteredApartments.length === 0 && (
          <div style={styles.empty}>
            <p>لا توجد شقق مطابقة لمالك الحساب الحالي.</p>
            <button 
              onClick={() => navigate('/apartments/create')}
              style={styles.addButton}
            >
              إضافة شقة جديدة
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    flexWrap: 'wrap',
    gap: '20px',
  },
  title: {
    color: '#333',
    fontSize: '28px',
    margin: 0,
  },
  apartmentsList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '20px',
  },
  apartmentCard: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
    padding: '20px',
    transition: 'transform 0.2s, box-shadow 0.2s',
    border: '1px solid #eee',
    '&:hover': {
      transform: 'translateY(-5px)',
      boxShadow: '0 5px 15px rgba(0, 0, 0, 0.1)',
    },
  },
  apartmentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
    borderBottom: '1px solid #eee',
    paddingBottom: '10px',
  },
  apartmentTitle: {
    margin: 0,
    color: '#2c3e50',
    fontSize: '20px',
  },
  availability: {
    backgroundColor: '#f0f8ff',
    color: '#3498db',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 'bold',
  },
  apartmentDetails: {
    marginBottom: '20px',
  },
  detailItem: {
    margin: '8px 0',
    color: '#555',
    fontSize: '16px',
  },
  detailLabel: {
    fontWeight: 'bold',
    color: '#333',
  },
  actions: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
  },
  viewButton: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#2980b9',
    },
  },
  editButton: {
    backgroundColor: '#f39c12',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#e67e22',
    },
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#c0392b',
    },
  },
  addButton: {
    backgroundColor: '#2ecc71',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#27ae60',
    },
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '18px',
    color: '#555',
  },
  error: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '18px',
    color: '#e74c3c',
  },
  empty: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '18px',
    color: '#555',
    width: '100%',
  },
};

export default MyApartments;