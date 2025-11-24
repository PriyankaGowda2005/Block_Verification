import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { certificatesAPI } from '../services/api';

function Verify() {
  const { certificateId } = useParams();
  const [searchId, setSearchId] = useState(certificateId || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (certificateId) {
      handleVerify(certificateId);
    }
  }, [certificateId]);

  const handleVerify = async (id) => {
    if (!id) {
      alert('Please enter a certificate ID');
      return;
    }
    setLoading(true);
    try {
      const response = await certificatesAPI.verify(id);
      setResult(response.data);
    } catch (error) {
      console.error('Error verifying certificate:', error);
      setResult({
        isValid: false,
        error: error.response?.data?.error || 'Certificate not found'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleVerify(searchId);
  };

  return (
    <div>
      <h1>Verify Certificate</h1>
      <div className="card" style={{ marginBottom: '20px' }}>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px' }}>
            <label>Certificate ID</label>
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter certificate ID (e.g., CERT-1234567890-ABC123)"
              style={{ width: '100%', padding: '10px', marginTop: '5px' }}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Verifying...' : 'Verify Certificate'}
          </button>
        </form>
      </div>

      {result && (
        <div className="card">
          {result.isValid ? (
            <div style={{ color: '#27ae60' }}>
              <h2 style={{ color: '#27ae60' }}>✓ Certificate Verified</h2>
              <p style={{ fontSize: '18px', marginTop: '10px' }}>
                This certificate is valid and verified on the blockchain.
              </p>
              {result.certificate && (
                <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
                  <h3>Certificate Details</h3>
                  <p><strong>Student:</strong> {result.certificate.studentName}</p>
                  <p><strong>Course:</strong> {result.certificate.courseName}</p>
                  <p><strong>Certificate ID:</strong> {result.certificate.certificateId}</p>
                  <p><strong>Completion Date:</strong> {new Date(result.certificate.completionDate).toLocaleDateString()}</p>
                  <p><strong>Issued:</strong> {new Date(result.certificate.issuedAt).toLocaleDateString()}</p>
                </div>
              )}
              {result.blockchainData && (
                <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#e8f5e9', borderRadius: '5px' }}>
                  <h3>Blockchain Verification</h3>
                  <p><strong>Status:</strong> Verified on Ethereum Blockchain</p>
                  <p><strong>Hash:</strong> <code style={{ fontSize: '12px', wordBreak: 'break-all' }}>{result.blockchainData.certificateHash}</code></p>
                </div>
              )}
            </div>
          ) : (
            <div style={{ color: '#e74c3c' }}>
              <h2 style={{ color: '#e74c3c' }}>✗ Certificate Verification Failed</h2>
              <p style={{ fontSize: '18px', marginTop: '10px' }}>
                {result.error || result.message || 'This certificate could not be verified. It may not exist or the hash does not match.'}
              </p>
            </div>
          )}
        </div>
      )}

      <div className="card" style={{ marginTop: '20px' }}>
        <h3>How to Verify</h3>
        <ol style={{ lineHeight: '1.8' }}>
          <li>Enter the Certificate ID from the certificate PDF</li>
          <li>Click "Verify Certificate" to check against the blockchain</li>
          <li>The system will verify the certificate hash stored on Ethereum</li>
          <li>If valid, you'll see the certificate details and blockchain confirmation</li>
        </ol>
        <p style={{ marginTop: '15px', color: '#7f8c8d' }}>
          <strong>Note:</strong> Certificates are stored on the Ethereum blockchain, ensuring they cannot be tampered with or forged.
        </p>
      </div>
    </div>
  );
}

export default Verify;

