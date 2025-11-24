import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import Students from './pages/Students';
import Certificates from './pages/Certificates';
import Verify from './pages/Verify';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="container">
            <h1>Certificate Verification System</h1>
            <div>
              <Link to="/">Dashboard</Link>
              <Link to="/courses">Courses</Link>
              <Link to="/students">Students</Link>
              <Link to="/certificates">Certificates</Link>
              <Link to="/verify">Verify</Link>
            </div>
          </div>
        </nav>
        <div className="container">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/students" element={<Students />} />
            <Route path="/certificates" element={<Certificates />} />
            <Route path="/verify" element={<Verify />} />
            <Route path="/verify/:certificateId" element={<Verify />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;

