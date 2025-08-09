import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const ApartmentDetail = ({ token, currentUser }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [apartment, setApartment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedOfferId, setSelectedOfferId] = useState('');
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [acceptedClients, setAcceptedClients] = useState([]);
  const [offersAcceptedCount, setOffersAcceptedCount] = useState(null);
  const [error, setError] = useState(null);

  const fetchAcceptedClients = async () => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/api/users/apartments/${id}/accepted-clients/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.total_accepted_offers !== undefined) {
        setOffersAcceptedCount(res.data.total_accepted_offers);
        setAcceptedClients(null);
      } else {
        setAcceptedClients(res.data);
        setOffersAcceptedCount(null);
      }
    } catch (error) {
      setAcceptedClients([]);
      setOffersAcceptedCount(null);
      console.error('Error fetching accepted clients:', error);
    }
  };

  const fetchApartment = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/users/apartments/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApartment(res.data);

      const isOwner = String(res.data.owner.id) === String(currentUser);
      if (isOwner) {
        await fetchAcceptedClients();
      } else {
        setAcceptedClients([]);
        setOffersAcceptedCount(null);
      }
      setError(null);
    } catch (e) {
      setError('فشل في جلب بيانات الشقة.');
      setApartment(null);
      setAcceptedClients([]);
      setOffersAcceptedCount(null);
      console.error('Error fetching apartment:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && id) fetchApartment();
  }, [token, id, currentUser]);

  const submitOffer = async () => {
    if (!selectedOfferId) {
      alert('برجاء اختيار العرض المناسب.');
      return;
    }
    if (!clientName.trim()) {
      alert('برجاء إدخال الاسم.');
      return;
    }
    if (!phone.trim()) {
      alert('برجاء إدخال رقم الهاتف.');
      return;
    }

    setSubmitting(true);
    try {
      const postData = {
        offer_id: selectedOfferId,
        client: currentUser,
        client_phone: phone.trim(),
        client_name: clientName.trim(),
      };

      await axios.post(
        `http://127.0.0.1:8000/api/users/apartments/${id}/accept-offer/`,
        postData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      alert('تم إرسال العرض بنجاح.');
      setSelectedOfferId('');
      setClientName('');
      setPhone('');
      await fetchAcceptedClients();
    } catch (error) {
      if (error.response && error.response.data) {
        alert(`حدث خطأ أثناء إرسال العرض: ${JSON.stringify(error.response.data)}`);
      } else {
        alert('حدث خطأ أثناء إرسال العرض.');
      }
      console.error('Error submitting offer:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={styles.loading}>جاري تحميل بيانات الشقة...</div>;
  if (error) return <div style={styles.error}>{error}</div>;
  if (!apartment) return <div style={styles.empty}>لا توجد بيانات لعرضها.</div>;

  const isOwner = String(apartment.owner.id) === String(currentUser);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>{apartment.title}</h2>
          <div style={styles.statusBadge}>
            {apartment.is_available ? 'متاحة' : 'غير متاحة'}
          </div>
        </div>

        <div style={styles.detailsGrid}>
          <div style={styles.detailItem}>
            <span style={styles.detailLabel}>العنوان:</span>
            <span>{apartment.address}</span>
          </div>
          <div style={styles.detailItem}>
            <span style={styles.detailLabel}>السعر:</span>
            <span>{apartment.price} ر.س</span>
          </div>
          <div style={styles.detailItem}>
            <span style={styles.detailLabel}>نوع العملية:</span>
            <span>{apartment.operation_type}</span>
          </div>
          <div style={styles.detailItem}>
            <span style={styles.detailLabel}>البائع:</span>
            <span>{apartment.owner.first_name} {apartment.owner.last_name}</span>
          </div>
          <div style={styles.detailItem}>
            <span style={styles.detailLabel}>البريد الإلكتروني:</span>
            <span>{apartment.owner.email}</span>
          </div>
        </div>

        {isOwner && (
          <div style={styles.ownerActions}>
            <button
              onClick={() => navigate(`/apartments/edit/${id}`)}
              disabled={submitting}
              style={styles.editButton}
            >
              تعديل الشقة
            </button>
            <button
              onClick={async () => {
                if (window.confirm('هل أنت متأكد من حذف هذه الشقة؟')) {
                  try {
                    setSubmitting(true);
                    await axios.delete(`http://127.0.0.1:8000/api/users/apartments/${id}/`, {
                      headers: { Authorization: `Bearer ${token}` },
                    });
                    alert('تم حذف الشقة بنجاح.');
                    navigate('/apartments');
                  } catch (error) {
                    alert('حدث خطأ أثناء حذف الشقة.');
                    console.error('Error deleting apartment:', error);
                  } finally {
                    setSubmitting(false);
                  }
                }
              }}
              disabled={submitting}
              style={styles.deleteButton}
            >
              حذف الشقة
            </button>
          </div>
        )}

        {/* المشترين: اختيار العرض وملء البيانات */}
        {!isOwner && apartment.operation_type === 'rent' && apartment.offers && apartment.offers.length > 0 ? (
          <div style={styles.offerSection}>
            <h3 style={styles.sectionTitle}>اختر خطة الاشتراك</h3>
            <div style={styles.offersGrid}>
              {apartment.offers.map((offer) => (
                <div 
                  key={offer.id} 
                  style={{
                    ...styles.offerCard,
                    ...(selectedOfferId === String(offer.id) && styles.selectedOffer)
                  }}
                  onClick={() => setSelectedOfferId(String(offer.id))}
                >
                  <h4 style={styles.offerTitle}>{offer.subscription_plan_display}</h4>
                  <p style={styles.offerPrice}>{offer.price} ر.س</p>
                </div>
              ))}
            </div>

            <h3 style={styles.sectionTitle}>بيانات العميل</h3>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>الاسم الكامل</label>
              <input
                type="text"
                value={clientName}
                onChange={e => setClientName(e.target.value)}
                disabled={submitting}
                style={styles.formInput}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>رقم الهاتف</label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                disabled={submitting}
                style={styles.formInput}
              />
            </div>
            <button 
              onClick={submitOffer} 
              disabled={submitting || !selectedOfferId}
              style={styles.submitButton}
            >
              {submitting ? 'جارٍ الإرسال...' : 'إرسال الطلب'}
            </button>

            {offersAcceptedCount !== null && (
              <p style={styles.acceptedCount}>
                عدد العروض المقبولة: {offersAcceptedCount}
              </p>
            )}
          </div>
        ) : (
          !isOwner && <p style={styles.noOffers}>لا توجد عروض متاحة لهذه الشقة حالياً.</p>
        )}

        {/* المالك: عرض تفاصيل العملاء المقبولين */}
        {isOwner && acceptedClients && (
          <div style={styles.clientsSection}>
            <h3 style={styles.sectionTitle}>العملاء المقبولون</h3>
            {acceptedClients.length === 0 ? (
              <p style={styles.noClients}>لا يوجد عملاء تم قبول عروضهم بعد.</p>
            ) : (
              <div style={styles.clientsTable}>
                <div style={styles.tableHeader}>
                  <div style={styles.tableCell}>اسم العميل</div>
                  <div style={styles.tableCell}>رقم الهاتف</div>
                  <div style={styles.tableCell}>خطة الاشتراك</div>
                  <div style={styles.tableCell}>تاريخ القبول</div>
                </div>
                {acceptedClients.map(client => (
                  <div key={client.client_id} style={styles.tableRow}>
                    <div style={styles.tableCell}>{client.client_name || 'غير معروف'}</div>
                    <div style={styles.tableCell}>{client.client_phone}</div>
                    <div style={styles.tableCell}>{client.subscription_plan}</div>
                    <div style={styles.tableCell}>{new Date(client.accepted_at).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    padding: '20px',
    width: '100vw',
    margin: 0,
    position: 'fixed',
    top: 0,
    left: 0,
    overflowY: 'auto',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    padding: '2rem',
    width: '100%',
    maxWidth: '800px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
    borderBottom: '1px solid #eee',
    paddingBottom: '1rem',
  },
  title: {
    margin: 0,
    color: '#2c3e50',
    fontSize: '1.8rem',
  },
  statusBadge: {
    backgroundColor: '#f0f8ff',
    color: '#3498db',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    fontSize: '0.9rem',
    fontWeight: 'bold',
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '1rem',
    marginBottom: '2rem',
  },
  detailItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.3rem',
  },
  detailLabel: {
    fontWeight: 'bold',
    color: '#555',
    fontSize: '0.9rem',
  },
  ownerActions: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
    flexWrap: 'wrap',
  },
  editButton: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '0.8rem 1.2rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#2980b9',
    },
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '0.8rem 1.2rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#c0392b',
    },
  },
  offerSection: {
    marginTop: '2rem',
    paddingTop: '2rem',
    borderTop: '1px solid #eee',
  },
  sectionTitle: {
    color: '#2c3e50',
    marginBottom: '1rem',
  },
  offersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  offerCard: {
    border: '1px solid #ddd',
    borderRadius: '6px',
    padding: '1rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
    '&:hover': {
      borderColor: '#3498db',
    },
  },
  selectedOffer: {
    borderColor: '#3498db',
    backgroundColor: '#f0f8ff',
  },
  offerTitle: {
    margin: '0 0 0.5rem 0',
    color: '#2c3e50',
  },
  offerPrice: {
    margin: 0,
    color: '#27ae60',
    fontWeight: 'bold',
  },
  formGroup: {
    marginBottom: '1rem',
  },
  formLabel: {
    display: 'block',
    marginBottom: '0.5rem',
    color: '#555',
    fontWeight: '500',
  },
  formInput: {
    width: '100%',
    padding: '0.8rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '1rem',
    boxSizing: 'border-box',
  },
  submitButton: {
    backgroundColor: '#2ecc71',
    color: 'white',
    border: 'none',
    padding: '0.8rem 1.2rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '1rem',
    width: '100%',
    marginTop: '1rem',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#27ae60',
    },
  },
  acceptedCount: {
    textAlign: 'center',
    marginTop: '1rem',
    color: '#555',
  },
  noOffers: {
    textAlign: 'center',
    color: '#555',
    marginTop: '2rem',
  },
  clientsSection: {
    marginTop: '2rem',
    paddingTop: '2rem',
    borderTop: '1px solid #eee',
  },
  noClients: {
    textAlign: 'center',
    color: '#555',
  },
  clientsTable: {
    border: '1px solid #ddd',
    borderRadius: '6px',
    overflow: 'hidden',
  },
  tableHeader: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    backgroundColor: '#f5f5f5',
    fontWeight: 'bold',
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    borderTop: '1px solid #ddd',
    '&:hover': {
      backgroundColor: '#f9f9f9',
    },
  },
  tableCell: {
    padding: '0.8rem',
    borderRight: '1px solid #ddd',
    '&:last-child': {
      borderRight: 'none',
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
  },
};

export default ApartmentDetail;