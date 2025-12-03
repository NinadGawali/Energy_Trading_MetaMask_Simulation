import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";

export default function UserRegistration() {
  const [formData, setFormData] = useState({
    name: "",
    wallet_address: "",
    email: "",
  });
  const [message, setMessage] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const connectWallet = async () => {
    if (!window.ethereum) {
      setMessage({ text: "MetaMask not installed! Please enter wallet address manually.", type: "warning" });
      return;
    }

    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      if (accounts.length > 0) {
        setFormData({ ...formData, wallet_address: accounts[0] });
        setMessage({ text: "Wallet connected!", type: "success" });
      }
    } catch (err) {
      console.error("Error connecting wallet:", err);
      setMessage({ text: "Failed to connect MetaMask", type: "error" });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear message when user types
    if (message.text) {
      setMessage({ text: "", type: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: "", type: "" });
    setLoading(true);

    // Validate wallet address
    const trimmedAddress = formData.wallet_address.trim();
    if (!trimmedAddress.match(/^0x[a-fA-F0-9]{40}$/i)) {
      setMessage({ 
        text: "Invalid wallet address format (must be 0x followed by 40 hex characters)", 
        type: "error" 
      });
      setLoading(false);
      return;
    }

    // Validate name
    if (!formData.name.trim()) {
      setMessage({ text: "Please enter your name", type: "error" });
      setLoading(false);
      return;
    }

    try {
      // Register user - all users can both buy and sell by default
      await axios.post(`${BACKEND_URL}/api/users`, {
        name: formData.name.trim(),
        wallet_address: trimmedAddress,
        user_type: "both", // All users can buy and sell
        email: formData.email.trim() || null
      });
      
      setMessage({ text: "Registration successful! Redirecting to login...", type: "success" });
      
      setTimeout(() => {
        navigate("/login");
      }, 1500);
      
    } catch (err) {
      if (err.response?.status === 409) {
        setMessage({ 
          text: "This wallet is already registered. Please login instead.", 
          type: "error" 
        });
      } else {
        console.error("Registration error:", err);
        setMessage({
          text: err.response?.data?.error || "Registration failed. Please try again.",
          type: "error",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: "500px", margin: "0 auto" }}>
        <h1 className="card-header">📝 Register</h1>
        
        <p style={{ color: "#666", marginBottom: "1.5rem", textAlign: "center" }}>
          Register to buy and sell renewable energy on our platform
        </p>

        {message.text && (
          <div className={`alert alert-${message.type}`}>{message.text}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Wallet Address *</label>
            <input
              type="text"
              name="wallet_address"
              className="form-input"
              value={formData.wallet_address}
              onChange={handleChange}
              placeholder="0x..."
              style={{ fontFamily: "monospace" }}
              required
            />
            <button
              type="button"
              className="btn btn-success"
              onClick={connectWallet}
              style={{ marginTop: "0.5rem", width: "100%" }}
            >
              🦊 Connect MetaMask
            </button>
          </div>

          <div className="form-group">
            <label className="form-label">Name *</label>
            <input
              type="text"
              name="name"
              className="form-input"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your name or company name"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email (optional)</label>
            <input
              type="email"
              name="email"
              className="form-input"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
            />
          </div>

          <div style={{ 
            background: "#e8f5e9", 
            padding: "1rem", 
            borderRadius: "8px", 
            marginBottom: "1rem" 
          }}>
            <p style={{ color: "#2e7d32", margin: 0, fontSize: "0.9rem" }}>
              ✅ All registered users can both <strong>buy</strong> and <strong>sell</strong> energy!
            </p>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loading}
            style={{ width: "100%" }}
          >
            {loading ? "Registering..." : "Register"}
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
            Already have an account?
          </p>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate("/login")}
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}
