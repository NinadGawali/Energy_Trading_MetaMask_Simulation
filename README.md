# ⚡ P2P Renewable Energy Trading Platform

A decentralized peer-to-peer energy trading platform built with React, Node.js, SQLite, and Ethereum blockchain (Sepolia Testnet). Features AI-powered price predictions using Google Gemini.

---

## ✨ Features

- **Blockchain Transactions**: Real ETH transactions on Sepolia testnet via MetaMask
- **Dual Role System**: Users can both buy and sell energy
- **AI Price Predictions**: Google Gemini AI provides market price recommendations
- **Energy Marketplace**: List, browse, and purchase renewable energy
- **Transaction History**: Complete record of all trades
- **Multiple Energy Sources**: Solar, Wind, Hydro, Geothermal, Biomass

---

## 🛠 Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | React 18, React Router 6, ethers.js 6 |
| Backend | Node.js, Express.js |
| Database | SQLite3 |
| Blockchain | Ethereum (Sepolia Testnet) |
| AI Service | Python Flask, Google Gemini AI |
| Wallet | MetaMask |

---

## 📦 Prerequisites

Make sure you have installed:

- **Node.js** (v16+) - https://nodejs.org/
- **Python** (v3.8+) - https://www.python.org/
- **MetaMask** browser extension - https://metamask.io/
- **Git** - https://git-scm.com/

You will also need:
- **Google Gemini API Key** - https://makersuite.google.com/app/apikey
- **Sepolia Test ETH** - https://sepoliafaucet.com/

---

## 📁 Project Structure

```
Energy_Trading_MetaMask_Simulation/
├── backend/                 # Node.js API Server (Port 5000)
│   ├── database/
│   │   └── init.js         # Database setup
│   ├── routes/
│   │   ├── users.js
│   │   ├── listings.js
│   │   └── transactions.js
│   ├── server.js
│   └── package.json
│
├── p2p/                     # React Frontend (Port 3000)
│   ├── src/
│   │   ├── components/
│   │   ├── App.js
│   │   └── App.css
│   └── package.json
│
├── price-prediction/        # Python AI Service (Port 5001)
│   ├── app.py
│   └── requirements.txt
│
└── README.md
```

---

## 🚀 Installation & Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Energy_Trading_MetaMask_Simulation.git
cd Energy_Trading_MetaMask_Simulation
```

---

### Step 2: Backend Setup

Open **Terminal 1**:

```bash
cd backend
npm install
```

Create `backend/.env` file with this content:

```
PORT=5000
NODE_ENV=development
```

Initialize the database:

```bash
node database/init.js
```

---

### Step 3: Frontend Setup

Open **Terminal 2**:

```bash
cd p2p
npm install
```

Create `p2p/.env` file with this content:

```
REACT_APP_BACKEND_URL=http://localhost:5000
REACT_APP_PREDICTION_URL=http://localhost:5001
```

---

### Step 4: AI Service Setup (Python)

Open **Terminal 3**:

```bash
cd price-prediction
```

Create and activate virtual environment:

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Mac/Linux
python3 -m venv venv
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create `price-prediction/.env` file with this content:

```
GEMINI_API_KEY=your_gemini_api_key_here
BACKEND_URL=http://localhost:5000
FLASK_PORT=5001
```

> ⚠️ Replace `your_gemini_api_key_here` with your actual Gemini API key

---

## ▶️ Running the Application

Run these commands in **3 separate terminals**:

### Terminal 1 - Backend

```bash
cd backend
node server.js
```

### Terminal 2 - Frontend

```bash
cd p2p
npm start
```

### Terminal 3 - AI Service

```bash
cd price-prediction
venv\Scripts\activate
python app.py
```

Open browser: **http://localhost:3000**

---

## 🦊 MetaMask Setup

1. Install MetaMask browser extension
2. Create or import a wallet
3. Switch to **Sepolia Test Network**
4. Get free test ETH from: https://sepoliafaucet.com/

---

## 📖 How to Use

### Register
1. Go to Register page
2. Enter your name and MetaMask wallet address
3. Click Register

### Login
1. Go to Login page
2. Enter your wallet address
3. Select role (Provider or Buyer)
4. Click Login

### Sell Energy (Provider)
1. Login as Provider
2. Fill listing form (source, amount, price)
3. Click Create Listing

### Buy Energy (Buyer)
1. Login as Buyer
2. Browse available listings
3. Click Buy → Confirm in MetaMask

---

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/users` | GET | Get all users |
| `/api/users/wallet/:address` | GET | Get user by wallet |
| `/api/users` | POST | Register user |
| `/api/listings` | GET | Get active listings |
| `/api/listings` | POST | Create listing |
| `/api/transactions` | GET | Get transactions |
| `/api/transactions` | POST | Create transaction |
| `/predict` | POST | Get AI price prediction |

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| MetaMask not connecting | Ensure you're on Sepolia network |
| Backend error | Check port 5000 is free |
| Python module not found | Activate venv and run `pip install -r requirements.txt` |
| Transaction fails | Check you have enough Sepolia ETH |
| Database error | Run `node database/init.js` |

---

## 📄 License

MIT License - see [LICENSE](LICENSE) file

---

**Built for sustainable energy trading ⚡🌱**
