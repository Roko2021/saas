// ApartmentEdit.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const ApartmentEdit = ({ token, currentUser }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [apartment, setApartment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState('');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState('');
  const [operationType, setOperationType] = useState('rent');
  const [isAvailable, setIsAvailable] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchApartment = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://127.0.0.1:8000/api/users/apartments/${id}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setApartment(res.data);

        setTitle(res.data.title);
        setAddress(res.data.address);
        setPrice(res.data.price);
        setOperationType(res.data.operation_type);
        setIsAvailable(res.data.is_available);

        // تحقق هل المالك الحالي هو المستخدم
        if (res.data.owner.id !== currentUser) {
          setError('غير مسموح لك بتحرير هذه الشقة.');
        } else {
          setError(null);
        }
      } catch (err) {
        setError('حدث خطأ أثناء تحميل بيانات الشقة.');
      } finally {
        setLoading(false);
      }
    };

    fetchApartment();
  }, [id, token, currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (error) return;

    setSubmitting(true);
    try {
      await axios.patch(
        `http://127.0.0.1:8000/api/users/apartments/${id}/`,
        {
          title,
          address,
          price: parseFloat(price),
          operation_type: operationType,
          is_available: isAvailable,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert('تم تحديث الشقة بنجاح.');
      navigate(`/apartments/${id}`);
    } catch (err) {
      alert('حدث خطأ أثناء تحديث الشقة.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p>جاري تحميل بيانات الشقة...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!apartment) return null;

  return (
    <div>
      <h2>تعديل الشقة</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>العنوان:</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div>
          <label>العنوان التفصيلي:</label>
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} required rows={3} />
        </div>
        <div>
          <label>السعر:</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            min="0"
            step="0.01"
          />
        </div>
        <div>
          <label>نوع العملية:</label>
          <select value={operationType} onChange={(e) => setOperationType(e.target.value)}>
            <option value="rent">إيجار</option>
            <option value="sale">بيع</option>
          </select>
        </div>
        <div>
          <label>
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
            />
            متاحة
          </label>
        </div>
        <button type="submit" disabled={submitting}>
          {submitting ? 'جارٍ التحديث...' : 'تحديث الشقة'}
        </button>
      </form>
    </div>
  );
};

export default ApartmentEdit;
