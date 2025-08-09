import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    first_name: '',
    last_name: ''
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await axios.post('http://127.0.0.1:8000/api/users/register/', formData);
      alert('تم التسجيل بنجاح. يمكنك تسجيل الدخول الآن.');
      navigate('/login');
    } catch (err) {
      if (err.response && err.response.data) {
        // تحسين عرض رسائل الخطأ
        const errorMessages = Object.values(err.response.data).flat().join('\n');
        setError(errorMessages);
      } else {
        setError('حدث خطأ أثناء التسجيل');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>تسجيل حساب جديد</h2>
        
        {error && (
          <div style={styles.errorContainer}>
            {error.split('\n').map((msg, i) => (
              <p key={i} style={styles.errorText}>{msg}</p>
            ))}
          </div>
        )}
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>البريد الإلكتروني</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>اسم المستخدم</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>الاسم الأول</label>
            <input
              type="text"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>اسم العائلة</label>
            <input
              type="text"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>كلمة المرور</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            style={{
              ...styles.button,
              ...(loading && styles.buttonDisabled)
            }}
          >
            {loading ? 'جارٍ التسجيل...' : 'تسجيل'}
          </button>
          
          <p style={styles.loginLink}>
            لديك حساب بالفعل؟{' '}
            <span 
              style={styles.linkText}
              onClick={() => navigate('/login')}
            >
              تسجيل الدخول
            </span>
          </p>
        </form>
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
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    padding: '2rem',
    width: '100%',
    maxWidth: '450px',
    margin: '0 auto',
  },
  title: {
    textAlign: 'center',
    color: '#333',
    marginBottom: '1.5rem',
    fontSize: '1.5rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    color: '#555',
    fontSize: '0.9rem',
    fontWeight: '500',
  },
  input: {
    padding: '0.8rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '1rem',
    width: '100%',
    boxSizing: 'border-box',
    transition: 'border 0.3s',
  },
  button: {
    backgroundColor: '#4CAF50',
    color: 'white',
    padding: '0.8rem',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '1rem',
    width: '100%',
    transition: 'background-color 0.3s',
  },
  buttonDisabled: {
    backgroundColor: '#cccccc',
    cursor: 'not-allowed',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: '0.8rem',
    borderRadius: '4px',
    marginBottom: '1rem',
  },
  errorText: {
    color: '#f44336',
    margin: '0.2rem 0',
    fontSize: '0.9rem',
  },
  loginLink: {
    textAlign: 'center',
    marginTop: '1rem',
    color: '#666',
  },
  linkText: {
    color: '#4CAF50',
    cursor: 'pointer',
    fontWeight: '500',
    textDecoration: 'underline',
  },
};

export default Register;