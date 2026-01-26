import React, { useState, useEffect } from 'react';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';

function LoginHistory() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLoginHistory = async () => {
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        const response = await axios.get('users/login_history/', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSessions(response.data);
      } catch (err) {
        setError('Failed to load login history');
      } finally {
        setLoading(false);
      }
    };

    fetchLoginHistory();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="login-history">
      <h3>Login History</h3>
      <div className="sessions-list">
        {sessions.map((session, index) => (
          <div key={index} className="session-item">
            <p>Login: {new Date(session.login_time).toLocaleString()}</p>
            <p>IP: {session.ip_address}</p>
            <p>Status: {session.is_active ? 'Active' : 'Inactive'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default LoginHistory;