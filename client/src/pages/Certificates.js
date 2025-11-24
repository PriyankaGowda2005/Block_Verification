import React, { useState, useEffect } from 'react';
import { certificatesAPI } from '../services/api';

function Certificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCertificates();
  }, []);

  const loadCertificates = async () => {
    try {
      const response = await certificatesAPI.getAll();
      setCertificates(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading certificates:', error);
      setLoading(false);
    }
  };

  const handleDownload = (certificate) => {
    certificatesAPI.download(certificate._id);
  };

  if (loading) {
    return <div className="loading">Loading certificates...</div>;
  }

  return (
    <div>
      <h1>Certificates</h1>
      {certificates.length === 0 ? (
        <div className="card">
          <p>No certificates issued yet. Complete a course to generate a certificate!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '20px' }}>
          {certificates.map(certificate => (
            <div key={certificate._id} className="card">
              <h3>{certificate.courseName}</h3>
              <p><strong>Student:</strong> {certificate.studentName}</p>
              <p><strong>Certificate ID:</strong> {certificate.certificateId}</p>
              <p><strong>Issued:</strong> {new Date(certificate.issuedAt).toLocaleDateString()}</p>
              <p><strong>Completion Date:</strong> {new Date(certificate.completionDate).toLocaleDateString()}</p>
              {certificate.blockchainTxHash && (
                <p style={{ fontSize: '12px', color: '#7f8c8d', wordBreak: 'break-all' }}>
                  <strong>Blockchain TX:</strong> {certificate.blockchainTxHash}
                </p>
              )}
              <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                <button 
                  className="btn btn-primary"
                  onClick={() => handleDownload(certificate)}
                >
                  Download PDF
                </button>
                <a 
                  href={`/verify/${certificate.certificateId}`}
                  className="btn btn-success"
                >
                  Verify Certificate
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Certificates;

