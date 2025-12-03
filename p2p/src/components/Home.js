import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function Home() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem("currentUser");
    if (userData) {
      try {
        setCurrentUser(JSON.parse(userData));
      } catch (err) {
        console.error("Error parsing user data:", err);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    setCurrentUser(null);
  };

  return (
    <div className="container">
      <div className="card">
        <div style={{ textAlign: "center" }}>
          <h1 style={{ fontSize: "3rem", marginBottom: "1rem", color: "#1e3c72" }}>
            ⚡ P2P Renewable Energy Trading
          </h1>
          <p style={{ fontSize: "1.3rem", color: "#666", marginBottom: "2rem" }}>
            Trade renewable energy directly using blockchain technology
          </p>

          {!currentUser ? (
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
              <Link to="/login" className="btn btn-primary" style={{ fontSize: "1.2rem", padding: "1rem 2rem" }}>
                🔐 Login
              </Link>
              <Link to="/register" className="btn btn-success" style={{ fontSize: "1.2rem", padding: "1rem 2rem" }}>
                📝 Register
              </Link>
            </div>
          ) : (
            <div className="wallet-info">
              <p style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>
                ✅ Logged in as: <strong>{currentUser.name}</strong>
              </p>
              <p className="wallet-address">{currentUser.wallet}</p>
              <p style={{ marginTop: "1rem", fontSize: "1rem" }}>
                Role: <strong>{currentUser.userType === "provider" ? "🌞 Provider" : "🔋 Buyer"}</strong>
              </p>
              <div style={{ marginTop: "1.5rem", display: "flex", gap: "1rem", justifyContent: "center" }}>
                {currentUser.userType === "provider" && (
                  <Link to="/provider" className="btn btn-success">
                    Go to Provider Dashboard →
                  </Link>
                )}
                {currentUser.userType === "buyer" && (
                  <Link to="/buyer" className="btn btn-primary">
                    Go to Buyer Dashboard →
                  </Link>
                )}
                <button 
                  className="btn btn-warning" 
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card" style={{ borderLeft: "5px solid #11998e" }}>
          <h2 style={{ color: "#11998e", marginBottom: "1rem" }}>
            🌞 For Energy Providers
          </h2>
          <p style={{ marginBottom: "1.5rem", lineHeight: "1.6" }}>
            List your excess renewable energy for sale. Set your own prices and
            duration. Receive SepoliaETH directly to your wallet.
          </p>
          <Link to="/login" className="btn btn-success">
            Login as Provider →
          </Link>
        </div>

        <div className="card" style={{ borderLeft: "5px solid #667eea" }}>
          <h2 style={{ color: "#667eea", marginBottom: "1rem" }}>
            🔋 For Energy Buyers
          </h2>
          <p style={{ marginBottom: "1.5rem", lineHeight: "1.6" }}>
            Browse available renewable energy listings. Purchase energy with
            SepoliaETH. Support green energy producers directly.
          </p>
          <Link to="/login" className="btn btn-primary">
            Login as Buyer →
          </Link>
        </div>
      </div>

      <div className="card">
        <h2 style={{ textAlign: "center", marginBottom: "2rem", color: "#1e3c72" }}>
          📊 Platform Features
        </h2>
        <div className="grid grid-3">
          <div style={{ textAlign: "center", padding: "1rem" }}>
            <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>🔗</div>
            <h3>Blockchain Powered</h3>
            <p style={{ color: "#666" }}>
              Secure transactions using Ethereum Sepolia testnet
            </p>
          </div>
          <div style={{ textAlign: "center", padding: "1rem" }}>
            <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>🤖</div>
            <h3>AI Price Predictions</h3>
            <p style={{ color: "#666" }}>
              Gemini AI analyzes market trends for optimal pricing
            </p>
          </div>
          <div style={{ textAlign: "center", padding: "1rem" }}>
            <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>🌱</div>
            <h3>Green Energy Focus</h3>
            <p style={{ color: "#666" }}>
              Support solar, wind, hydro, and other renewable sources
            </p>
          </div>
        </div>
      </div>

      <div className="card" style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white" }}>
        <h2 style={{ textAlign: "center", marginBottom: "1rem" }}>
          🚀 Quick Start Guide
        </h2>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <ol style={{ lineHeight: "2", fontSize: "1.1rem" }}>
            <li>Register with your Ethereum wallet address</li>
            <li>Login as a provider or buyer based on your role</li>
            <li>Providers: Create energy listings with pricing and duration</li>
            <li>Buyers: Browse marketplace and purchase with SepoliaETH</li>
            <li>Check AI-powered price predictions for market insights</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
