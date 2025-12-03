import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";

export default function Login() {
  const [walletAddress, setWalletAddress] = useState("");
  const [loginAs, setLoginAs] = useState("provider"); // provider or buyer mode
  const [message, setMessage] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleMetaMaskLogin = async () => {
    if (!window.ethereum) {
      setMessage({ text: "MetaMask not installed! Please enter wallet address manually.", type: "warning" });
      return;
    }

    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      if (accounts.length > 0) {
        setWalletAddress(accounts[0]);
        setMessage({ text: "Wallet connected! Click Login to continue.", type: "success" });
      }
    } catch (err) {
      console.error("Error connecting wallet:", err);
      setMessage({ text: "Failed to connect MetaMask", type: "error" });
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage({ text: "", type: "" });
    setLoading(true);

    // Basic validation
    const trimmedAddress = walletAddress.trim();
    if (!trimmedAddress) {
      setMessage({ text: "Please enter a wallet address", type: "error" });
      setLoading(false);
      return;
    }

    if (!trimmedAddress.match(/^0x[a-fA-F0-9]{40}$/i)) {
      setMessage({ text: "Invalid wallet address format (must be 0x followed by 40 hex characters)", type: "error" });
      setLoading(false);
      return;
    }

    try {
      // Check if user exists in database
      const response = await axios.get(`${BACKEND_URL}/api/users/wallet/${trimmedAddress}`);
      
      if (response.data.user) {
        const user = response.data.user;
        
        // User found - check if they can login as the selected role
        // "both" users can login as either provider or buyer
        const canLogin = user.user_type === "both" || user.user_type === loginAs;
        
        if (canLogin) {
          // Store user session in localStorage
          localStorage.setItem("currentUser", JSON.stringify({
            id: user.id,
            wallet: user.wallet_address,
            userType: loginAs, // The role they chose to login as
            actualType: user.user_type, // Their registered type
            name: user.name
          }));

          setMessage({ text: `Welcome back, ${user.name}!`, type: "success" });
          
          // Redirect to appropriate dashboard
          setTimeout(() => {
            navigate(loginAs === "provider" ? "/provider" : "/buyer");
          }, 500);
        } else {
          setMessage({ 
            text: `You are registered as "${user.user_type}" only. Please select that option or update your profile to "both".`, 
            type: "error" 
          });
        }
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setMessage({ 
          text: "Wallet not registered. Please register first!", 
          type: "error" 
        });
      } else {
        console.error("Login error:", err);
        setMessage({ 
          text: "Login failed. Please check your connection and try again.", 
          type: "error" 
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: "500px", margin: "0 auto" }}>
        <h1 className="card-header">🔐 Login</h1>

        {message.text && (
          <div className={`alert alert-${message.type}`}>{message.text}</div>
        )}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Wallet Address</label>
            <input
              type="text"
              className="form-input"
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
              placeholder="0x..."
              style={{ fontFamily: "monospace" }}
            />
            <button
              type="button"
              className="btn btn-success"
              onClick={handleMetaMaskLogin}
              style={{ marginTop: "0.5rem", width: "100%" }}
            >
              🦊 Connect MetaMask
            </button>
          </div>

          <div className="form-group">
            <label className="form-label">Login As</label>
            <div style={{ display: "flex", gap: "1rem" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
                <input
                  type="radio"
                  name="loginAs"
                  value="provider"
                  checked={loginAs === "provider"}
                  onChange={(e) => setLoginAs(e.target.value)}
                />
                🌞 Provider (Sell Energy)
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
                <input
                  type="radio"
                  name="loginAs"
                  value="buyer"
                  checked={loginAs === "buyer"}
                  onChange={(e) => setLoginAs(e.target.value)}
                />
                🔋 Buyer (Buy Energy)
              </label>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loading}
            style={{ width: "100%", marginTop: "1rem" }}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div style={{ 
          marginTop: "2rem", 
          padding: "1rem", 
          background: "#f8f9fa", 
          borderRadius: "8px",
          textAlign: "center"
        }}>
          <p style={{ color: "#666", marginBottom: "0.5rem" }}>
            Don't have an account?
          </p>
          <button 
            className="btn btn-success" 
            onClick={() => navigate("/register")}
          >
            Register Now
          </button>
        </div>
      </div>

      <div className="card" style={{ maxWidth: "500px", margin: "2rem auto 0" }}>
        <h3 style={{ marginBottom: "1rem", color: "#1e3c72" }}>
          📋 Test Accounts
        </h3>
        <div style={{ fontSize: "0.9rem", color: "#666" }}>
          <p><strong>User 1:</strong></p>
          <code style={{ 
            display: "block", 
            background: "#f0f0f0", 
            padding: "0.5rem", 
            borderRadius: "4px",
            marginBottom: "1rem",
            wordBreak: "break-all"
          }}>
            0xd60cff39dcd0c622fc7486cf98c49f846b485987
          </code>
          <p><strong>User 2:</strong></p>
          <code style={{ 
            display: "block", 
            background: "#f0f0f0", 
            padding: "0.5rem", 
            borderRadius: "4px",
            wordBreak: "break-all"
          }}>
            0x36AbCC61b58C395E1dCEDE5c199563DEe92FA860
          </code>
          <p style={{ marginTop: "1rem", fontStyle: "italic" }}>
            Both users can buy and sell energy!
          </p>
        </div>
      </div>
    </div>
  );
}
