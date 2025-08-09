import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ApartmentsList = ({ token, currentUser }) => {
  const [apartments, setApartments] = useState([]);
  const [showAvailable, setShowAvailable] = useState(true);
  const [loading, setLoading] = useState(false);
  const [newApartmentForm, setNewApartmentForm] = useState({
    title: '',
    address: '',
    price: '',
    operation_type: 'rent'
  });
  const [submittingNew, setSubmittingNew] = useState(false);
  const [errorNew, setErrorNew] = useState(null);
  const navigate = useNavigate();

  const fetchApartments = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `http://127.0.0.1:8000/api/users/apartments/?is_available=${showAvailable}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const apartmentsList = Array.isArray(response.data) 
        ? response.data 
        : response.data.results || response.data.data || [];
      setApartments(apartmentsList);
    } catch (error) {
      console.error('Error fetching apartments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchApartments();
  }, [showAvailable, token]);

  const toggleAvailability = async (apartmentId, currentStatus) => {
    try {
      await axios.patch(
        `http://127.0.0.1:8000/api/users/apartments/${apartmentId}/`,
        { is_available: !currentStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchApartments();
    } catch (error) {
      console.error('Error updating apartment:', error);
    }
  };

  const deleteApartment = async (apartmentId) => {
    if (!window.confirm('هل أنت متأكد من حذف الشقة؟')) return;
    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/users/apartments/${apartmentId}/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchApartments();
    } catch (error) {
      console.error('Error deleting apartment:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewApartmentForm(prev => ({ ...prev, [name]: value }));
  };

  const handleAddApartment = async (e) => {
    e.preventDefault();
    setErrorNew(null);

    if (!newApartmentForm.title.trim() || !newApartmentForm.address.trim() || !newApartmentForm.price) {
      setErrorNew('يرجى ملء كل الحقول المطلوبة');
      return;
    }

    setSubmittingNew(true);
    try {
      await axios.post(
        `http://127.0.0.1:8000/api/users/apartments/`,
        {
          ...newApartmentForm,
          price: parseFloat(newApartmentForm.price),
          is_available: true
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewApartmentForm({
        title: '',
        address: '',
        price: '',
        operation_type: 'rent'
      });
      fetchApartments();
    } catch (error) {
      console.error('Error adding apartment:', error);
      setErrorNew(error.response?.data?.message || 'حدث خطأ أثناء إضافة الشقة');
    } finally {
      setSubmittingNew(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>قائمة الشقق</h2>
        <label style={styles.filterToggle}>
          <input
            type="checkbox"
            checked={showAvailable}
            onChange={(e) => setShowAvailable(e.target.checked)}
          />
          <span>عرض الشقق المتاحة فقط</span>
        </label>
      </div>

      {/* نموذج إضافة شقة جديدة */}
      <div style={styles.addFormContainer}>
        <h3 style={styles.sectionTitle}>إضافة شقة جديدة</h3>
        <form onSubmit={handleAddApartment} style={styles.addForm}>
          <div style={styles.formGroup}>
            <label style={styles.label}>عنوان الشقة</label>
            <input
              type="text"
              name="title"
              value={newApartmentForm.title}
              onChange={handleInputChange}
              disabled={submittingNew}
              required
              style={styles.input}
            />
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>العنوان التفصيلي</label>
            <textarea
              name="address"
              value={newApartmentForm.address}
              onChange={handleInputChange}
              disabled={submittingNew}
              required
              rows={3}
              style={styles.textarea}
            />
          </div>
          
          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label style={styles.label}>السعر</label>
              <input
                type="number"
                name="price"
                value={newApartmentForm.price}
                onChange={handleInputChange}
                disabled={submittingNew}
                required
                min="0"
                step="0.01"
                style={styles.input}
              />
            </div>
            
            <div style={styles.formGroup}>
              <label style={styles.label}>نوع العملية</label>
              <select
                name="operation_type"
                value={newApartmentForm.operation_type}
                onChange={handleInputChange}
                disabled={submittingNew}
                style={styles.select}
              >
                <option value="rent">إيجار</option>
                <option value="sale">بيع</option>
              </select>
            </div>
          </div>

          {errorNew && <p style={styles.error}>{errorNew}</p>}

          <button 
            type="submit" 
            disabled={submittingNew} 
            style={styles.submitButton}
          >
            {submittingNew ? 'جارٍ الإضافة...' : 'إضافة شقة'}
          </button>
        </form>
      </div>

      {/* حالة التحميل والبيانات الفارغة */}
      {loading && <p style={styles.loading}>جاري تحميل البيانات...</p>}
      {!loading && apartments.length === 0 && (
        <p style={styles.emptyMessage}>لا توجد شقق متاحة حالياً</p>
      )}

      {/* قائمة الشقق */}
      <div style={styles.apartmentsGrid}>
        {apartments.map((apt) => (
          <div key={apt.id} style={styles.apartmentCard}>
            <div 
              style={styles.apartmentContent}
              onClick={() => navigate(`/apartments/${apt.id}`)}
            >
              <div style={styles.apartmentHeader}>
                <h3 style={styles.apartmentTitle}>{apt.title}</h3>
                {Number(apt.owner.id) === Number(currentUser) && (
                  <span style={styles.ownerBadge}>ملكك</span>
                )}
                <span style={styles.availabilityBadge(apt.is_available)}>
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
                  <span style={styles.detailLabel}>نوع العملية:</span> 
                  <span style={styles.operationTypeBadge(apt.operation_type)}>
                    {apt.operation_type === 'rent' ? 'إيجار' : 'بيع'}
                  </span>
                </p>
              </div>
              
              <div style={styles.ownerInfo}>
                <p style={styles.ownerName}>
                  {apt.owner.first_name} {apt.owner.last_name}
                </p>
                <p style={styles.ownerEmail}>{apt.owner.email}</p>
              </div>
            </div>

            {Number(apt.owner.id) === Number(currentUser) && (
              <div style={styles.apartmentActions}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleAvailability(apt.id, apt.is_available);
                  }}
                  style={styles.toggleButton}
                >
                  {apt.is_available ? 'تعطيل التوفر' : 'تفعيل التوفر'}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteApartment(apt.id);
                  }}
                  style={styles.deleteButton}
                >
                  حذف
                </button>
              </div>
            )}
          </div>
        ))}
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
    color: '#2c3e50',
    fontSize: '28px',
    margin: 0,
  },
  filterToggle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    userSelect: 'none',
  },
  addFormContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '30px',
    border: '1px solid #e0e0e0',
  },
  sectionTitle: {
    color: '#2c3e50',
    marginTop: 0,
    marginBottom: '20px',
  },
  addForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  formRow: {
    display: 'flex',
    gap: '20px',
    '@media (max-width: 768px)': {
      flexDirection: 'column',
      gap: '20px',
    },
  },
  label: {
    color: '#34495e',
    fontSize: '14px',
    fontWeight: '500',
  },
  input: {
    padding: '10px 12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '16px',
    width: '100%',
    boxSizing: 'border-box',
    transition: 'border-color 0.3s',
    ':focus': {
      outline: 'none',
      borderColor: '#3498db',
      boxShadow: '0 0 0 2px rgba(52, 152, 219, 0.2)',
    },
  },
  textarea: {
    padding: '10px 12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '16px',
    width: '100%',
    boxSizing: 'border-box',
    minHeight: '80px',
    resize: 'vertical',
    transition: 'border-color 0.3s',
    ':focus': {
      outline: 'none',
      borderColor: '#3498db',
      boxShadow: '0 0 0 2px rgba(52, 152, 219, 0.2)',
    },
  },
  select: {
    padding: '10px 12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '16px',
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: 'white',
    transition: 'border-color 0.3s',
    ':focus': {
      outline: 'none',
      borderColor: '#3498db',
      boxShadow: '0 0 0 2px rgba(52, 152, 219, 0.2)',
    },
  },
  error: {
    color: '#e74c3c',
    margin: 0,
    fontSize: '14px',
  },
  submitButton: {
    backgroundColor: '#2ecc71',
    color: 'white',
    border: 'none',
    padding: '12px 20px',
    borderRadius: '6px',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
    alignSelf: 'flex-start',
    ':hover': {
      backgroundColor: '#27ae60',
    },
    ':disabled': {
      backgroundColor: '#95a5a6',
      cursor: 'not-allowed',
    },
  },
  loading: {
    textAlign: 'center',
    padding: '20px',
    color: '#7f8c8d',
  },
  emptyMessage: {
    textAlign: 'center',
    padding: '20px',
    color: '#7f8c8d',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
  },
  apartmentsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '20px',
    '@media (max-width: 768px)': {
      gridTemplateColumns: '1fr',
    },
  },
  apartmentCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
    border: '1px solid #e0e0e0',
    transition: 'transform 0.3s, box-shadow 0.3s',
    ':hover': {
      transform: 'translateY(-5px)',
      boxShadow: '0 5px 15px rgba(0, 0, 0, 0.1)',
    },
  },
  apartmentContent: {
    padding: '20px',
    cursor: 'pointer',
  },
  apartmentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
    flexWrap: 'wrap',
    gap: '10px',
  },
  apartmentTitle: {
    margin: 0,
    color: '#2c3e50',
    fontSize: '18px',
    flex: 1,
    minWidth: '200px',
  },
  ownerBadge: {
    backgroundColor: '#e8f5e9',
    color: '#2e7d32',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 'bold',
  },
  availabilityBadge: (isAvailable) => ({
    backgroundColor: isAvailable ? '#e3f2fd' : '#ffebee',
    color: isAvailable ? '#0d47a1' : '#c62828',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 'bold',
  }),
  apartmentDetails: {
    marginBottom: '15px',
  },
  detailItem: {
    margin: '8px 0',
    color: '#34495e',
    fontSize: '14px',
    display: 'flex',
    gap: '5px',
    flexWrap: 'wrap',
  },
  detailLabel: {
    fontWeight: '500',
    color: '#2c3e50',
  },
  operationTypeBadge: (type) => ({
    backgroundColor: type === 'rent' ? '#e3f2fd' : '#e8f5e9',
    color: type === 'rent' ? '#0d47a1' : '#2e7d32',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    marginLeft: '5px',
  }),
  ownerInfo: {
    borderTop: '1px solid #eee',
    paddingTop: '15px',
    marginTop: '15px',
  },
  ownerName: {
    margin: '0 0 5px 0',
    color: '#2c3e50',
    fontSize: '14px',
  },
  ownerEmail: {
    margin: 0,
    color: '#7f8c8d',
    fontSize: '13px',
  },
  apartmentActions: {
    display: 'flex',
    borderTop: '1px solid #eee',
    padding: '15px',
    gap: '10px',
  },
  toggleButton: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '4px',
    fontSize: '14px',
    cursor: 'pointer',
    flex: 1,
    transition: 'background-color 0.3s',
    ':hover': {
      backgroundColor: '#2980b9',
    },
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '4px',
    fontSize: '14px',
    cursor: 'pointer',
    flex: 1,
    transition: 'background-color 0.3s',
    ':hover': {
      backgroundColor: '#c0392b',
    },
  },
};

export default ApartmentsList;