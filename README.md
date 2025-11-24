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

## Installation

1. Install dependencies:
```bash
npm install
cd client && npm install && cd ..
```

2. Set up environment variables:
```bash
cp .env.example .env
```

3. Configure your `.env` file with:
   - MongoDB connection string
   - Ethereum network RPC URL
   - Private key for blockchain transactions
   - JWT secret

4. Compile and deploy smart contract:
```bash
npm run compile-contract
npm run migrate
```

5. Start the development server:
```bash
npm run dev
```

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

