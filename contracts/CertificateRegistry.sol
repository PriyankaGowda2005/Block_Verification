// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title CertificateRegistry
 * @dev Smart contract for storing and verifying educational certificates on blockchain
 */
contract CertificateRegistry {
    // Certificate structure
    struct Certificate {
        string certificateId;
        string studentName;
        string courseName;
        uint256 completionDate;
        string certificateHash;
        address issuer;
        bool exists;
    }

    // Mapping from certificate ID to certificate data
    mapping(string => Certificate) public certificates;
    
    // Array to store all certificate IDs
    string[] public certificateIds;
    
    // Events
    event CertificateIssued(
        string indexed certificateId,
        string studentName,
        string courseName,
        uint256 completionDate,
        string certificateHash,
        address issuer
    );
    
    event CertificateVerified(
        string indexed certificateId,
        bool isValid
    );

    /**
     * @dev Issue a new certificate
     * @param _certificateId Unique identifier for the certificate
     * @param _studentName Name of the student
     * @param _courseName Name of the completed course
     * @param _completionDate Timestamp of course completion
     * @param _certificateHash SHA-256 hash of the certificate PDF
     */
    function issueCertificate(
        string memory _certificateId,
        string memory _studentName,
        string memory _courseName,
        uint256 _completionDate,
        string memory _certificateHash
    ) public {
        require(bytes(_certificateId).length > 0, "Certificate ID cannot be empty");
        require(bytes(_studentName).length > 0, "Student name cannot be empty");
        require(bytes(_courseName).length > 0, "Course name cannot be empty");
        require(!certificates[_certificateId].exists, "Certificate already exists");

        certificates[_certificateId] = Certificate({
            certificateId: _certificateId,
            studentName: _studentName,
            courseName: _courseName,
            completionDate: _completionDate,
            certificateHash: _certificateHash,
            issuer: msg.sender,
            exists: true
        });

        certificateIds.push(_certificateId);

        emit CertificateIssued(
            _certificateId,
            _studentName,
            _courseName,
            _completionDate,
            _certificateHash,
            msg.sender
        );
    }

    /**
     * @dev Verify a certificate by comparing hash
     * @param _certificateId The certificate ID to verify
     * @param _certificateHash The hash to verify against
     * @return isValid True if certificate exists and hash matches
     */
    function verifyCertificate(
        string memory _certificateId,
        string memory _certificateHash
    ) public view returns (bool isValid) {
        Certificate memory cert = certificates[_certificateId];
        
        if (!cert.exists) {
            return false;
        }

        // Compare the provided hash with stored hash
        isValid = keccak256(bytes(cert.certificateHash)) == keccak256(bytes(_certificateHash));
        
        return isValid;
    }

    /**
     * @dev Get certificate details
     * @param _certificateId The certificate ID
     * @return Certificate data
     */
    function getCertificate(string memory _certificateId)
        public
        view
        returns (
            string memory,
            string memory,
            string memory,
            uint256,
            string memory,
            address,
            bool
        )
    {
        Certificate memory cert = certificates[_certificateId];
        require(cert.exists, "Certificate does not exist");

        return (
            cert.certificateId,
            cert.studentName,
            cert.certificateHash,
            cert.completionDate,
            cert.courseName,
            cert.issuer,
            cert.exists
        );
    }

    /**
     * @dev Check if certificate exists
     * @param _certificateId The certificate ID to check
     * @return True if certificate exists
     */
    function certificateExists(string memory _certificateId) public view returns (bool) {
        return certificates[_certificateId].exists;
    }

    /**
     * @dev Get total number of certificates issued
     * @return Total count
     */
    function getTotalCertificates() public view returns (uint256) {
        return certificateIds.length;
    }
}

