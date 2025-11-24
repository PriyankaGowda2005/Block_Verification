import React, { useState, useEffect } from 'react';
import { coursesAPI, studentsAPI, certificatesAPI } from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState({
    courses: 0,
    students: 0,
    certificates: 0,
    loading: true
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [coursesRes, studentsRes, certificatesRes] = await Promise.all([
        coursesAPI.getAll(),
        studentsAPI.getAll(),
        certificatesAPI.getAll()
      ]);

      setStats({
        courses: coursesRes.data.length,
        students: studentsRes.data.length,
        certificates: certificatesRes.data.length,
        loading: false
      });
    } catch (error) {
      console.error('Error loading stats:', error);
      setStats({ ...stats, loading: false });
    }
  };

  if (stats.loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div>
      <h1>Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px' }}>
        <div className="card">
          <h3>Total Courses</h3>
          <p style={{ fontSize: '36px', color: '#3498db', marginTop: '10px' }}>{stats.courses}</p>
        </div>
        <div className="card">
          <h3>Total Students</h3>
          <p style={{ fontSize: '36px', color: '#27ae60', marginTop: '10px' }}>{stats.students}</p>
        </div>
        <div className="card">
          <h3>Certificates Issued</h3>
          <p style={{ fontSize: '36px', color: '#e74c3c', marginTop: '10px' }}>{stats.certificates}</p>
        </div>
      </div>
      <div className="card" style={{ marginTop: '30px' }}>
        <h2>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <a href="/courses" className="btn btn-primary">Manage Courses</a>
          <a href="/students" className="btn btn-primary">Manage Students</a>
          <a href="/certificates" className="btn btn-primary">View Certificates</a>
          <a href="/verify" className="btn btn-success">Verify Certificate</a>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

