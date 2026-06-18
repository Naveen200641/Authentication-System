import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogOut, User, Shield, Terminal, Clock, Activity, Cpu, Database } from 'lucide-react';

const Dashboard = () => {
  const { user, token, logout, apiUrl } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [consoleLogs, setConsoleLogs] = useState([]);

  // Fetch dashboard stats from protected API
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`${apiUrl}/dashboard/stats`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setStats(data);
          
          // Generate some developer console lines showing JWT validation steps
          addConsoleLog('SUCCESS: Valid session token detected.', 'success');
          addConsoleLog(`Decoded user ID: ${user?.id}`, 'info');
          addConsoleLog(`Active DB connections: ${data.systemMetrics.dbStatus}`, 'info');
        } else {
          addConsoleLog('ERROR: Failed to fetch dashboard statistics.', 'error');
        }
      } catch (err) {
        console.error(err);
        addConsoleLog('ERROR: Network connectivity failed.', 'error');
      } finally {
        setLoadingStats(false);
      }
    };

    // Initialize console logs
    setConsoleLogs([
      { text: 'SYSTEM: Initializing developer console...', type: 'system' },
      { text: `CLIENT: Requesting token authorization header...`, type: 'info' },
      { text: `JWT: Sending payload signature to security server...`, type: 'info' }
    ]);

    fetchStats();
  }, [token, apiUrl, user]);

  const addConsoleLog = (text, type = 'info') => {
    setConsoleLogs(prev => [...prev, { text, type, time: new Date().toLocaleTimeString() }]);
  };

  // Decode JWT payload locally for visual representation
  const getDecodedPayload = () => {
    if (!token) return '{}';
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        window.atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.stringify(JSON.parse(jsonPayload), null, 2);
    } catch (e) {
      return 'Failed to parse payload';
    }
  };

  const getDecodedHeader = () => {
    if (!token) return '{}';
    try {
      const base64Url = token.split('.')[0];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonHeader = decodeURIComponent(
        window.atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.stringify(JSON.parse(jsonHeader), null, 2);
    } catch (e) {
      return 'Failed to parse header';
    }
  };

  return (
    <div className="dashboard-container animate-fade-in">
      {/* Top Navigation */}
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <Shield size={24} className="gradient-accent-text" style={{ color: '#6366f1' }} />
          <span className="gradient-text">ShieldAuth</span>
        </div>
        <div className="nav-profile">
          <div className="user-badge">
            <div className="avatar">
              {user?.username ? user.username.charAt(0).toUpperCase() : 'U'}
            </div>
            <span>{user?.username}</span>
          </div>
          <button className="btn-secondary" onClick={logout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="dashboard-content">
        <div className="dashboard-header">
          <h1 className="dashboard-title">
            Welcome back, <span className="gradient-accent-text">{user?.username || 'User'}</span>
          </h1>
          <p className="dashboard-subtitle">
            Secure session authorized via JWT token encryption.
          </p>
        </div>

        {/* Stats Row */}
        <div className="dashboard-grid">
          {/* Stat 1: Total Platform Users */}
          <div className="stat-card">
            <div className="stat-icon-wrapper primary">
              <Database size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-label">Database Accounts</span>
              <span className="stat-value">
                {loadingStats ? '...' : stats?.userCount || '1'}
              </span>
            </div>
          </div>

          {/* Stat 2: Active Sessions */}
          <div className="stat-card">
            <div className="stat-icon-wrapper accent">
              <Activity size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-label">Active Sessions</span>
              <span className="stat-value">
                {loadingStats ? '...' : stats?.activeSessions || '1'}
              </span>
            </div>
          </div>

          {/* Stat 3: Security Score */}
          <div className="stat-card">
            <div className="stat-icon-wrapper success">
              <Shield size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-label">Security Health</span>
              <span className="stat-value">
                {loadingStats ? '...' : `${stats?.sessionSecurityScore}%` || '100%'}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Panels */}
        <div className="dashboard-sections">
          {/* JWT Token Decoder Console */}
          <div className="panel-card">
            <h3 className="panel-title">
              <Terminal size={18} style={{ color: '#06b6d4' }} />
              JWT Session Token Inspection
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '20px' }}>
              Authentication is stateless. The client stores this signature in localStorage and sends it on each request.
            </p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div>
                <span className="form-label" style={{ fontSize: '0.75rem' }}>JWT Header</span>
                <pre style={{ 
                  background: 'rgba(0,0,0,0.3)', 
                  border: '1px solid var(--glass-border)',
                  padding: '12px',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  color: '#fca5a5',
                  overflowX: 'auto',
                  fontFamily: 'Courier New, Courier, monospace'
                }}>
                  {getDecodedHeader()}
                </pre>
              </div>
              <div>
                <span className="form-label" style={{ fontSize: '0.75rem' }}>JWT Payload (Decoded)</span>
                <pre style={{ 
                  background: 'rgba(0,0,0,0.3)', 
                  border: '1px solid var(--glass-border)',
                  padding: '12px',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  color: '#67e8f9',
                  overflowX: 'auto',
                  fontFamily: 'Courier New, Courier, monospace'
                }}>
                  {getDecodedPayload()}
                </pre>
              </div>
            </div>

            <div>
              <span className="form-label" style={{ fontSize: '0.75rem' }}>Raw Signature (Authorization Header)</span>
              <div style={{ 
                background: 'rgba(0,0,0,0.4)', 
                border: '1px solid var(--glass-border)',
                padding: '12px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                color: '#94a3b8',
                wordBreak: 'break-all',
                maxHeight: '80px',
                overflowY: 'auto',
                fontFamily: 'Courier New, Courier, monospace',
                lineHeight: '1.4'
              }}>
                <span style={{ color: '#6366f1', fontWeight: 'bold' }}>Bearer </span>
                {token}
              </div>
            </div>
          </div>

          {/* Activity Log / System Console */}
          <div className="panel-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 className="panel-title">
                <Clock size={18} style={{ color: '#10b981' }} />
                Realtime Operations Log
              </h3>
            </div>
            
            <div className="console-wrapper">
              {consoleLogs.map((log, index) => (
                <div key={index} className="console-line">
                  <span style={{ color: '#64748b', marginRight: '6px' }}>[{log.time || 'INIT'}]</span>
                  {log.type === 'error' && <span className="console-warning">{log.text}</span>}
                  {log.type === 'success' && <span style={{ color: '#10b981' }}>{log.text}</span>}
                  {log.type === 'system' && <span style={{ color: '#a5b4fc' }}>{log.text}</span>}
                  {log.type === 'info' && <span style={{ color: '#e2e8f0' }}>{log.text}</span>}
                </div>
              ))}
            </div>

            <div>
              <h3 className="panel-title" style={{ fontSize: '1.05rem', marginBottom: '12px' }}>
                <Cpu size={16} /> Server Metrics
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: '#94a3b8' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '4px' }}>
                  <span>DB Status:</span>
                  <span style={{ color: '#10b981', fontWeight: '600' }}>{stats?.systemMetrics?.dbStatus || 'Connected'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '4px' }}>
                  <span>Server Memory:</span>
                  <span>{stats?.systemMetrics?.memoryUsage || '...'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>API Latency:</span>
                  <span style={{ color: '#06b6d4' }}>&lt; 5ms</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
