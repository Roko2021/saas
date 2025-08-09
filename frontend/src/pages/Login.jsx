import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Login({ setAccessToken }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/users/token/', {
        email,
        password,
      }, {
        headers: {
          'Content-Type': 'application/json',
        }
      });

      // تخزين التوكن في localStorage والحالة
      const token = response.data.access;
      localStorage.setItem('access_token', token);
      setAccessToken(token);

      // التوجيه الفوري بعد تحديث الحالة
      navigate('/apartments', { replace: true });
      
    } catch (err) {
      console.error('Login error:', err);
      setError('خطأ في تسجيل الدخول، يرجى التحقق من البيانات والمحاولة مرة أخرى');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>تسجيل الدخول</h2>
        <form onSubmit={handleLogin} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>البريد الإلكتروني</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={styles.input}
              autoFocus
            />
          </div>
          
          <div style={styles.inputGroup}>
            <label style={styles.label}>كلمة المرور</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={styles.input}
            />
          </div>
          
          <button 
            type="submit" 
            style={{
              ...styles.button,
              ...(isLoading && styles.buttonDisabled)
            }}
            disabled={isLoading}
          >
            {isLoading ? (
              <span style={styles.buttonText}>
                <span style={styles.spinner}>&#9696;</span> جاري التحميل...
              </span>
            ) : 'دخول'}
          </button>
        </form>
        
        {error && (
          <div style={styles.errorContainer}>
            <p style={styles.errorText}>{error}</p>
          </div>
        )}

        <div style={styles.footer}>
          <p style={styles.footerText}>
            ليس لديك حساب؟{' '}
            <span 
              style={styles.link} 
              onClick={() => navigate('/register')}
            >
              إنشاء حساب جديد
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

// الأنماط المحسنة
const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f5f7fa',
    padding: '20px',
    width: '100vw',
    margin: 0,
    position: 'fixed',
    top: 0,
    left: 0,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 8px 16px rgba(0, 0, 0, 0.1)',
    padding: '2.5rem',
    width: '100%',
    maxWidth: '420px',
    margin: '0 auto',
  },
  title: {
    textAlign: 'center',
    color: '#2c3e50',
    marginBottom: '2rem',
    fontSize: '1.8rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.6rem',
  },
  label: {
    color: '#34495e',
    fontSize: '0.95rem',
    fontWeight: '500',
  },
  input: {
    padding: '0.9rem 1rem',
    border: '1px solid #dfe6e9',
    borderRadius: '8px',
    fontSize: '1rem',
    width: '100%',
    boxSizing: 'border-box',
    transition: 'border-color 0.3s',
    ':focus': {
      outline: 'none',
      borderColor: '#3498db',
      boxShadow: '0 0 0 2px rgba(52, 152, 219, 0.2)',
    },
  },
  button: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '1rem',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '0.5rem',
    width: '100%',
    transition: 'background-color 0.3s, transform 0.2s',
    ':hover': {
      backgroundColor: '#2980b9',
      transform: 'translateY(-1px)',
    },
    ':active': {
      transform: 'translateY(0)',
    },
  },
  buttonDisabled: {
    backgroundColor: '#bdc3c7',
    cursor: 'not-allowed',
    ':hover': {
      backgroundColor: '#bdc3c7',
      transform: 'none',
    },
  },
  buttonText: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
  },
  spinner: {
    display: 'inline-block',
    animation: 'spin 1s linear infinite',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: '1rem',
    borderRadius: '8px',
    marginTop: '1.5rem',
  },
  errorText: {
    color: '#e74c3c',
    margin: 0,
    textAlign: 'center',
    fontSize: '0.9rem',
  },
  footer: {
    marginTop: '2rem',
    textAlign: 'center',
  },
  footerText: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
  },
  link: {
    color: '#3498db',
    cursor: 'pointer',
    fontWeight: '500',
    ':hover': {
      textDecoration: 'underline',
    },
  },
};

// أضف هذا في ملف CSS الرئيسي إذا كنت تستخدم CSS عادي
// @keyframes spin {
//   from { transform: rotate(0deg); }
//   to { transform: rotate(360deg); }
// }

export default Login;