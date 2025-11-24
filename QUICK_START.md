# 🚀 Quick Start - Get Running in 5 Minutes

## Prerequisites
- Node.js 16+
- MongoDB running (local or Atlas)
- Ganache running on port 8545

## Fast Setup

### 1. Install Dependencies
```bash
npm install
cd client && npm install && cd ..
```

### 2. Create `.env` File
```env
MONGODB_URI=mongodb://localhost:27017/certificate-system
PORT=5000
FRONTEND_URL=http://localhost:3000
ETHEREUM_RPC_URL=http://localhost:8545
PRIVATE_KEY=your_ganache_private_key_without_0x
```

### 3. Deploy Contract
```bash
npm run compile-contract
npm run migrate
# Copy contract address to .env as CONTRACT_ADDRESS=0x...
```

### 4. Run
```bash
npm run dev
```

### 5. Open Browser
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api/health

## Demo Flow
1. Create Course → Courses page
2. Register Student → Students page
3. Enroll Student → Select course, click Enroll
4. Mark Complete → Click "Mark Complete" → **Certificate auto-generated!**
5. View Certificate → Certificates page
6. Verify → Verify page, enter Certificate ID

Done! 🎉

