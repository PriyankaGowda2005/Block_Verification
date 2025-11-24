import React, { useState, useEffect } from 'react';
import { studentsAPI, coursesAPI } from '../services/api';

function Students() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    studentId: ''
  });
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [enrollCourseId, setEnrollCourseId] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [studentsRes, coursesRes] = await Promise.all([
        studentsAPI.getAll(),
        coursesAPI.getAll()
      ]);
      setStudents(studentsRes.data);
      setCourses(coursesRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await studentsAPI.create(formData);
      setShowForm(false);
      setFormData({ name: '', email: '', studentId: '' });
      loadData();
    } catch (error) {
      console.error('Error creating student:', error);
      alert('Error creating student: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleEnroll = async (studentId) => {
    if (!enrollCourseId) {
      alert('Please select a course');
      return;
    }
    try {
      await studentsAPI.enroll(studentId, enrollCourseId);
      setEnrollCourseId('');
      setSelectedStudent(null);
      loadData();
    } catch (error) {
      console.error('Error enrolling student:', error);
      alert('Error enrolling student: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleComplete = async (studentId, courseId) => {
    if (!window.confirm('Mark this course as completed? This will automatically generate a certificate.')) {
      return;
    }
    try {
      const response = await studentsAPI.complete(studentId, courseId);
      alert(response.data.certificate ? 
        'Course completed! Certificate generated successfully.' : 
        'Course marked as completed.');
      loadData();
    } catch (error) {
      console.error('Error completing course:', error);
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  };

  if (loading) {
    return <div className="loading">Loading students...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Students</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Register New Student'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <h2>Register New Student</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '15px' }}>
              <label>Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
              />
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label>Email *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
              />
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label>Student ID *</label>
              <input
                type="text"
                required
                value={formData.studentId}
                onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
              />
            </div>
            <button type="submit" className="btn btn-primary">Register Student</button>
          </form>
        </div>
      )}

      {students.length === 0 ? (
        <div className="card">
          <p>No students found. Register your first student!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '20px' }}>
          {students.map(student => (
            <div key={student._id} className="card">
              <h3>{student.name}</h3>
              <p><strong>Email:</strong> {student.email}</p>
              <p><strong>Student ID:</strong> {student.studentId}</p>
              
              <div style={{ marginTop: '15px' }}>
                <h4>Enrolled Courses:</h4>
                {student.enrolledCourses && student.enrolledCourses.length > 0 ? (
                  <div style={{ marginTop: '10px' }}>
                    {student.enrolledCourses.map((enrollment, idx) => {
                      const course = courses.find(c => c._id === enrollment.courseId?._id || c._id === enrollment.courseId);
                      return (
                        <div key={idx} style={{ 
                          padding: '10px', 
                          margin: '5px 0', 
                          backgroundColor: '#f8f9fa',
                          borderRadius: '5px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <div>
                            <strong>{course?.name || 'Unknown Course'}</strong>
                            <span style={{ 
                              marginLeft: '10px', 
                              padding: '2px 8px', 
                              borderRadius: '3px',
                              backgroundColor: enrollment.status === 'completed' ? '#27ae60' : '#3498db',
                              color: 'white',
                              fontSize: '12px'
                            }}>
                              {enrollment.status}
                            </span>
                          </div>
                          {enrollment.status === 'enrolled' && (
                            <button 
                              className="btn btn-success"
                              onClick={() => handleComplete(student._id, enrollment.courseId?._id || enrollment.courseId)}
                              style={{ fontSize: '12px', padding: '5px 10px' }}
                            >
                              Mark Complete
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p style={{ color: '#7f8c8d' }}>No enrolled courses</p>
                )}
              </div>

              <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                <select
                  value={enrollCourseId}
                  onChange={(e) => setEnrollCourseId(e.target.value)}
                  style={{ padding: '5px', flex: 1 }}
                >
                  <option value="">Select course to enroll</option>
                  {courses.map(course => (
                    <option key={course._id} value={course._id}>{course.name}</option>
                  ))}
                </select>
                <button 
                  className="btn btn-primary"
                  onClick={() => handleEnroll(student._id)}
                  disabled={!enrollCourseId}
                >
                  Enroll
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Students;

