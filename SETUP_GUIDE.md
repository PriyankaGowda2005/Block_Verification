# Complete Setup Guide for Demo

This guide will help you set up and run the Blockchain Certificate Verification System for a demo.

## 📋 Prerequisites Checklist

- [ ] Node.js 16+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] MongoDB installed and running OR MongoDB Atlas account
- [ ] Ganache installed (for local blockchain) OR Ethereum testnet access

## 🔧 Step-by-Step Setup

### 1. Install All Dependencies

```bash
# Navigate to project root
cd Block_Ver

# Install root dependencies (includes Truffle, Express, etc.)
npm install

# Install React frontend dependencies
cd client
npm install
cd ..
```

### 2. Set Up MongoDB

**Option A: Local MongoDB**

1. Install MongoDB from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Start MongoDB service:
   ```bash
   # Windows (run as administrator)
   net start MongoDB
   
   # Mac/Linux
   sudo systemctl start mongod
   # or
   brew services start mongodb-community
   ```
3. Verify it's running:
   ```bash
   mongosh
   # Should connect successfully
   ```

**Option B: MongoDB Atlas (Cloud - Recommended for Demo)**

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create free account
3. Create a new cluster (free tier is fine)
4. Get connection string:
   - Click "Connect" → "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database password

### 3. Set Up Local Blockchain (Ganache)

**Option A: Ganache GUI (Easiest)**

1. Download from [trufflesuite.com/ganache](https://trufflesuite.com/ganache/)
2. Install and open Ganache
3. Click "New Workspace" → "Quickstart"
4. Note the RPC Server: `http://127.0.0.1:8545`
5. Copy a private key from any account (click key icon)
   - Remove the `0x` prefix if present

**Option B: Ganache CLI**

```bash
npm install -g ganache
ganache --port 8545
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory (`Block_Ver/.env`):

```env
# MongoDB Configuration
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/certificate-system

# For MongoDB Atlas, use your connection string:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/certificate-system?retryWrites=true&w=majority

# Server Configuration
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Ethereum Blockchain Configuration
# For Ganache (local):
ETHEREUM_RPC_URL=http://localhost:8545

# For Sepolia testnet (optional):
# ETHEREUM_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID

# Private Key (from Ganache - WITHOUT 0x prefix)
# Example: if Ganache shows 0x1234..., use: 1234...
PRIVATE_KEY=your_ganache_private_key_here_without_0x

# Contract Address (will be set after deployment)
# Leave empty for now, will be filled after running migration
# CONTRACT_ADDRESS=0x...
```

**Important:** 
- Get private key from Ganache (click key icon on any account)
- Remove `0x` prefix if present
- Never commit `.env` file to git!

### 5. Deploy Smart Contract

```bash
# Compile the Solidity contract
npm run compile-contract

# Deploy to local blockchain (Ganache)
npm run migrate
```

**After migration, you'll see output like:**
```
Contract deployed at: 0x1234567890abcdef...
```

**Copy the contract address and add to `.env`:**
```env
CONTRACT_ADDRESS=0x1234567890abcdef...
```

### 6. Start the Application

**Option A: Run Both Together (Recommended)**
```bash
npm run dev
```

This starts:
- Backend API on http://localhost:5000
- Frontend on http://localhost:3000

**Option B: Run Separately**

Terminal 1 (Backend):
```bash
npm run server
```

Terminal 2 (Frontend):
```bash
npm run client
```

### 7. Verify Everything is Running

1. **Backend Health Check:**
   - Open http://localhost:5000/api/health
   - Should see: `{"status":"OK","message":"Server is running"}`

2. **Frontend:**
   - Open http://localhost:3000
   - Should see the dashboard

3. **MongoDB:**
   - Check console for: `MongoDB connected successfully`

4. **Blockchain:**
   - Check console for: `Contract loaded at address: 0x...`

## 🎯 Demo Workflow

### Complete End-to-End Demo

1. **Create a Course**
   - Go to "Courses" page
   - Click "Create New Course"
   - Fill in:
     - Name: "Blockchain Fundamentals"
     - Description: "Learn the basics of blockchain technology"
     - Duration: 40
     - Requirements: "Basic programming knowledge"
   - Click "Create Course"

2. **Register a Student**
   - Go to "Students" page
   - Click "Register New Student"
   - Fill in:
     - Name: "John Doe"
     - Email: "john@example.com"
     - Student ID: "STU-001"
   - Click "Register Student"

3. **Enroll Student in Course**
   - Find the student you just created
   - Select "Blockchain Fundamentals" from dropdown
   - Click "Enroll"

4. **Mark Course as Completed** (This automatically generates certificate!)
   - Find the enrolled course under the student
   - Click "Mark Complete"
   - **Certificate is automatically generated!**
   - You'll see a success message

5. **View Certificate**
   - Go to "Certificates" page
   - You'll see the generated certificate
   - Click "Download PDF" to download
   - Click "Verify Certificate" to verify on blockchain

6. **Verify Certificate**
   - Go to "Verify" page
   - Enter the Certificate ID (from the certificate)
   - Click "Verify Certificate"
   - You'll see verification result with blockchain confirmation

## 🐛 Troubleshooting

### MongoDB Connection Error
```
Error: MongoDB connection error
```
**Solution:**
- Make sure MongoDB is running: `mongosh` should connect
- Check `MONGODB_URI` in `.env` is correct
- For Atlas: Check IP whitelist and password

### Blockchain Connection Error
```
Error: Contract not loaded
```
**Solution:**
- Make sure Ganache is running on port 8545
- Check `ETHEREUM_RPC_URL` in `.env`
- Verify `PRIVATE_KEY` is correct (without 0x)
- Run `npm run migrate` again to deploy contract
- Check `CONTRACT_ADDRESS` in `.env` matches deployed address

### Port Already in Use
```
Error: Port 5000 (or 3000) already in use
```
**Solution:**
- Change `PORT=5000` to another port in `.env`
- Or stop the process using that port:
  ```bash
  # Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  
  # Mac/Linux
  lsof -ti:5000 | xargs kill
  ```

### Contract Deployment Fails
```
Error: Insufficient funds
```
**Solution:**
- Make sure Ganache is running
- Check you're using the correct private key from Ganache
- Restart Ganache to reset accounts

### Frontend Can't Connect to Backend
```
Network Error
```
**Solution:**
- Make sure backend is running on port 5000
- Check `proxy` in `client/package.json` is `http://localhost:5000`
- Check CORS is enabled in backend

## ✅ Verification Checklist

Before demo, verify:
- [ ] MongoDB is connected (check console)
- [ ] Smart contract is deployed (check console for contract address)
- [ ] Backend API is running (http://localhost:5000/api/health)
- [ ] Frontend is running (http://localhost:3000)
- [ ] Can create a course
- [ ] Can register a student
- [ ] Can enroll student in course
- [ ] Can mark course as completed
- [ ] Certificate is automatically generated
- [ ] Can download certificate PDF
- [ ] Can verify certificate

## 🎬 Demo Tips

1. **Prepare Test Data:**
   - Create 2-3 courses before demo
   - Register 2-3 students
   - This makes the demo smoother

2. **Show the Flow:**
   - Start with empty system
   - Create course → Register student → Enroll → Complete → Certificate generated
   - Show certificate PDF
   - Verify on blockchain

3. **Highlight Key Features:**
   - Automatic certificate generation
   - Blockchain verification
   - Beautiful PDF certificates
   - Public verification

4. **Have Backup:**
   - Screenshots of working system
   - Pre-generated certificates
   - Test data ready

## 📞 Need Help?

If you encounter issues:
1. Check console logs for errors
2. Verify all services are running (MongoDB, Ganache, Node)
3. Check `.env` file configuration
4. Try restarting all services
5. Check SYSTEM_DESCRIPTION.md for detailed system information

