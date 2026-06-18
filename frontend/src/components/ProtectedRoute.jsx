import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        background: '#0a0a0f',
        color: '#f8fafc',
        gap: '20px'
      }}>
        <div className="spinner" style={{ width: '40px', height: '40px', borderThickness: '3px' }}></div>
        <p style={{ letterSpacing: '0.05em', fontSize: '0.9rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '600' }}>
          Verifying secure credentials...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
