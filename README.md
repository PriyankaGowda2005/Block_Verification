# Blockchain Certificate Verification System

A complete blockchain-based system for generating, storing, and verifying educational certificates on the Ethereum blockchain.

## Features

- **Course Management**: Create and manage courses
- **Student Enrollment**: Enroll students in courses
- **Certificate Generation**: Automatically generate certificates when students complete courses
- **Blockchain Storage**: Store certificate hashes on Ethereum blockchain for tamper-proof verification
- **PDF Generation**: Generate beautiful PDF certificates
- **Public Verification**: Anyone can verify certificate authenticity using certificate ID
- **Web Interface**: Modern React frontend for managing and viewing certificates

## System Architecture

```
┌─────────────────┐
│   React Frontend │
└────────┬────────┘
         │
┌────────▼────────┐
│  Express API    │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐  ┌──▼────────┐
│ MongoDB│  │ Ethereum  │
│        │  │ Blockchain│
└────────┘  └───────────┘
```

## Tech Stack

- **Frontend**: React.js
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Blockchain**: Ethereum (Smart Contracts with Solidity)
- **PDF Generation**: PDFKit
- **Web3**: Web3.js for blockchain interaction

## 🚀 Quick Start Guide

### Prerequisites

- **Node.js** 16+ installed
- **MongoDB** installed and running (or MongoDB Atlas connection string)
- **Ganache** (for local blockchain) OR Ethereum testnet access (Sepolia)

### Step 1: Install Dependencies

```bash
# Install root dependencies
npm install

# Install client dependencies
cd client && npm install && cd ..
```

### Step 2: Set Up Environment Variables

Create a `.env` file in the root directory:

```bash
# Copy example (if .env.example exists)
cp .env.example .env
```

Or create `.env` manually with:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/certificate-system

# Server Configuration
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Ethereum Blockchain Configuration
# For local development (Ganache)
ETHEREUM_RPC_URL=http://localhost:8545

# Private Key (without 0x prefix)
# Get from Ganache or use a test account
PRIVATE_KEY=your_private_key_here_without_0x_prefix

# Contract Address (will be set after deployment)
# CONTRACT_ADDRESS=0x...
```

### Step 3: Set Up Local Blockchain (Ganache)

**Option A: Using Ganache GUI**

1. Download and install [Ganache](https://trufflesuite.com/ganache/)
2. Start Ganache on port 8545
3. Copy one of the account private keys (without 0x prefix) to `.env` as `PRIVATE_KEY`

**Option B: Using Ganache CLI**

```bash
npm install -g ganache
ganache --port 8545
```

### Step 4: Deploy Smart Contract

```bash
# Compile the contract
npm run compile-contract

# Deploy to local blockchain
npm run migrate
```

After deployment, copy the contract address from the console output and add it to `.env`:

```env
CONTRACT_ADDRESS=0x...
```

### Step 5: Start MongoDB

**Option A: Local MongoDB**

```bash
# Windows
mongod

# Mac/Linux
sudo systemctl start mongod
# or
brew services start mongodb-community
```

**Option B: MongoDB Atlas (Cloud)**

- Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Get connection string and update `MONGODB_URI` in `.env`

### Step 6: Run the Application

```bash
# Start both backend and frontend
npm run dev
```

This will start:

- **Backend API**: http://localhost:5000
- **Frontend**: http://localhost:3000

Or run separately:

```bash
# Terminal 1: Backend
npm run server

# Terminal 2: Frontend
npm run client
```

### Step 7: Test the System

1. Open http://localhost:3000 in your browser
2. Create a course
3. Register a student
4. Enroll student in course
5. Mark course as completed → **Certificate is automatically generated!**
6. Verify the certificate

## 📋 Demo Workflow

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed demo instructions.

## Project Structure

```
Block_Ver/
├── contracts/          # Solidity smart contracts
├── migrations/         # Truffle migrations
├── server/             # Backend API
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── utils/          # Utilities
│   └── index.js        # Server entry point
├── client/             # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── App.js
│   └── package.json
└── package.json
```

## API Endpoints

### Courses

- `POST /api/courses` - Create a new course
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course details

### Students

- `POST /api/students` - Register a student
- `GET /api/students` - Get all students
- `POST /api/students/:id/enroll` - Enroll student in course

### Certificates

- `POST /api/certificates/generate` - Generate certificate for completed course
- `GET /api/certificates/:id` - Get certificate details
- `GET /api/certificates/verify/:certificateId` - Verify certificate on blockchain
- `GET /api/certificates/download/:id` - Download certificate PDF

## Smart Contract

The `CertificateRegistry` smart contract stores certificate hashes on the blockchain:

- `issueCertificate()` - Store certificate hash
- `verifyCertificate()` - Verify certificate authenticity
- `getCertificate()` - Retrieve certificate data

## Usage

1. **Create a Course**: Admin creates courses through the web interface
2. **Enroll Students**: Students enroll in courses
3. **Complete Course**: Mark course as completed for a student
4. **Generate Certificate**: System automatically generates certificate and stores hash on blockchain
5. **Verify Certificate**: Anyone can verify certificate using the certificate ID

## License

MIT
