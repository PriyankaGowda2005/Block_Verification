const { Web3 } = require('web3');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

class BlockchainService {
  constructor() {
    this.web3 = null;
    this.contract = null;
    this.contractAddress = null;
    this.account = null;
    this.initialize();
  }

  async initialize() {
    try {
      // Initialize Web3
      const rpcUrl = process.env.ETHEREUM_RPC_URL || 'http://localhost:8545';
      this.web3 = new Web3(rpcUrl);

      // Get account from private key
      const privateKey = process.env.PRIVATE_KEY;
      if (privateKey) {
        this.account = this.web3.eth.accounts.privateKeyToAccount('0x' + privateKey);
        this.web3.eth.accounts.wallet.add(this.account);
      }

      // Load contract ABI and address
      await this.loadContract();
    } catch (error) {
      console.error('Error initializing blockchain service:', error);
    }
  }

  async loadContract() {
    try {
      // Try to load from build directory (Truffle)
      const buildPath = path.join(__dirname, '../../build/contracts/CertificateRegistry.json');
      
      if (fs.existsSync(buildPath)) {
        const contractData = JSON.parse(fs.readFileSync(buildPath, 'utf8'));
        this.contractAddress = process.env.CONTRACT_ADDRESS || contractData.networks?.[Object.keys(contractData.networks)[0]]?.address;
        
        if (this.contractAddress) {
          this.contract = new this.web3.eth.Contract(contractData.abi, this.contractAddress);
          console.log('Contract loaded at address:', this.contractAddress);
        } else {
          console.warn('Contract address not found. Please set CONTRACT_ADDRESS in .env');
        }
      } else {
        console.warn('Contract build file not found. Run "truffle compile" first.');
      }
    } catch (error) {
      console.error('Error loading contract:', error);
    }
  }

  async issueCertificate(certificateData) {
    if (!this.contract || !this.account) {
      throw new Error('Blockchain service not properly initialized. Check contract address and private key.');
    }

    try {
      const { certificateId, studentName, courseName, completionDate, certificateHash } = certificateData;

      // Convert completion date to Unix timestamp
      const timestamp = Math.floor(new Date(completionDate).getTime() / 1000);

      // Estimate gas
      const gasEstimate = await this.contract.methods
        .issueCertificate(certificateId, studentName, courseName, timestamp, certificateHash)
        .estimateGas({ from: this.account.address });

      // Send transaction
      const tx = await this.contract.methods
        .issueCertificate(certificateId, studentName, courseName, timestamp, certificateHash)
        .send({
          from: this.account.address,
          gas: gasEstimate,
          gasPrice: await this.web3.eth.getGasPrice()
        });

      return tx.transactionHash;
    } catch (error) {
      console.error('Error issuing certificate on blockchain:', error);
      throw error;
    }
  }

  async verifyCertificate(certificateId, certificateHash) {
    if (!this.contract) {
      throw new Error('Contract not loaded');
    }

    try {
      const isValid = await this.contract.methods
        .verifyCertificate(certificateId, certificateHash)
        .call();

      return isValid;
    } catch (error) {
      console.error('Error verifying certificate:', error);
      return false;
    }
  }

  async getCertificate(certificateId) {
    if (!this.contract) {
      throw new Error('Contract not loaded');
    }

    try {
      const certificate = await this.contract.methods
        .getCertificate(certificateId)
        .call();

      return {
        certificateId: certificate[0],
        studentName: certificate[1],
        courseName: certificate[4],
        completionDate: new Date(parseInt(certificate[3]) * 1000),
        certificateHash: certificate[2],
        issuer: certificate[5],
        exists: certificate[6]
      };
    } catch (error) {
      console.error('Error getting certificate:', error);
      throw error;
    }
  }

  async certificateExists(certificateId) {
    if (!this.contract) {
      throw new Error('Contract not loaded');
    }

    try {
      const exists = await this.contract.methods
        .certificateExists(certificateId)
        .call();

      return exists;
    } catch (error) {
      console.error('Error checking certificate existence:', error);
      return false;
    }
  }

  async getTotalCertificates() {
    if (!this.contract) {
      throw new Error('Contract not loaded');
    }

    try {
      const total = await this.contract.methods
        .getTotalCertificates()
        .call();

      return parseInt(total);
    } catch (error) {
      console.error('Error getting total certificates:', error);
      return 0;
    }
  }
}

module.exports = new BlockchainService();

