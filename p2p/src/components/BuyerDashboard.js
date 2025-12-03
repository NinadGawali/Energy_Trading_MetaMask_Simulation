import React, { useState, useEffect } from "react";
import axios from "axios";
import { BrowserProvider, parseEther } from "ethers";
import { useNavigate } from "react-router-dom";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";

export default function BuyerDashboard() {
  const [account, setAccount] = useState(null);
  const [userName, setUserName] = useState("");
  const [provider, setProvider] = useState(null);
  const [balance, setBalance] = useState("0");
  const [listings, setListings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  const connectMetaMask = async (wallet) => {
    if (!window.ethereum) {
      setMessage({ text: "MetaMask not installed! You can still view listings.", type: "warning" });
      return;
    }

    try {
      const browserProvider = new BrowserProvider(window.ethereum);
      setProvider(browserProvider);

      const bal = await browserProvider.getBalance(wallet);
      setBalance((Number(bal) / 1e18).toFixed(4));
    } catch (err) {
      console.error("Error connecting to MetaMask:", err);
      setMessage({ text: "Could not connect to MetaMask for balance check", type: "warning" });
    }
  };

  const fetchData = async (wallet) => {
    try {
      const [listingsRes, transactionsRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/listings`),
        axios.get(`${BACKEND_URL}/api/transactions/buyer/${wallet}`),
      ]);

      setListings(listingsRes.data.listings || []);
      setTransactions(transactionsRes.data.transactions || []);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  const buyEnergy = async (listing) => {
    // Always verify MetaMask account matches logged-in buyer
    if (!window.ethereum) {
      setMessage({ text: "MetaMask not installed!", type: "error" });
      return;
    }

    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      // Request accounts and create fresh provider
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const currentMetaMaskAccount = accounts[0];
      
      // CRITICAL: Verify MetaMask account matches logged-in buyer account
      if (currentMetaMaskAccount.toLowerCase() !== account.toLowerCase()) {
        setMessage({ 
          text: `MetaMask is connected to ${currentMetaMaskAccount.slice(0, 8)}...${currentMetaMaskAccount.slice(-6)}, but you're logged in as ${account.slice(0, 8)}...${account.slice(-6)}. Please switch to the correct account in MetaMask.`, 
          type: "error" 
        });
        setLoading(false);
        return;
      }

      // Verify not buying from yourself
      if (listing.provider_wallet.toLowerCase() === account.toLowerCase()) {
        setMessage({ 
          text: "You cannot buy your own listing!", 
          type: "error" 
        });
        setLoading(false);
        return;
      }

      const browserProvider = new BrowserProvider(window.ethereum);
      const signer = await browserProvider.getSigner();
      
      // Double-check signer address
      const signerAddress = await signer.getAddress();
      if (signerAddress.toLowerCase() !== account.toLowerCase()) {
        setMessage({ 
          text: "MetaMask account mismatch. Please ensure you're using the correct account.", 
          type: "error" 
        });
        setLoading(false);
        return;
      }

      console.log("Sending transaction:");
      console.log("  From (buyer):", signerAddress);
      console.log("  To (provider):", listing.provider_wallet);
      console.log("  Amount:", listing.total_price, "ETH");

      // Send transaction TO the provider's wallet
      const tx = await signer.sendTransaction({
        to: listing.provider_wallet,
        value: parseEther(listing.total_price.toString()),
      });

      setMessage({
        text: "Transaction submitted! Waiting for confirmation...",
        type: "info",
      });

      await tx.wait();

      // Record transaction in backend
      await axios.post(`${BACKEND_URL}/api/transactions`, {
        listing_id: listing.id,
        buyer_wallet: account,
        tx_hash: tx.hash,
      });

      setMessage({
        text: `Energy purchased successfully! TX: ${tx.hash}`,
        type: "success",
      });

      // Refresh data
      fetchData(account);
      
      const bal = await browserProvider.getBalance(account);
      setBalance((Number(bal) / 1e18).toFixed(4));
    } catch (err) {
      console.error("Transaction error:", err);
      setMessage({
        text: `Transaction failed: ${err.message}`,
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem("currentUser");
    if (!userData) {
      navigate("/login");
      return;
    }

    try {
      const user = JSON.parse(userData);
      // Allow access if user logged in as buyer (userType is the login selection)
      if (user.userType !== "buyer") {
        setMessage({ text: "Please login as a buyer to access this page.", type: "error" });
        setTimeout(() => navigate("/login"), 2000);
        return;
      }
      setAccount(user.wallet);
      setUserName(user.name);
      fetchData(user.wallet);
      connectMetaMask(user.wallet);
    } catch (err) {
      console.error("Error parsing user data:", err);
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h1 className="card-header" style={{ marginBottom: 0 }}>🔋 Buyer Dashboard</h1>
          {account && (
            <button className="btn btn-danger" onClick={logout}>
              🚪 Logout
            </button>
          )}
        </div>

        {!account ? (
          <div style={{ textAlign: "center", padding: "2rem" }}>
            <p>Loading...</p>
          </div>
        ) : (
          <>
            <div className="wallet-info">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ opacity: 0.9, fontSize: "1.2rem", fontWeight: "bold" }}>Welcome, {userName}!</p>
                  <p style={{ opacity: 0.9, marginTop: "1rem" }}>Connected Account:</p>
                  <p className="wallet-address">{account}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ opacity: 0.9 }}>Balance:</p>
                  <p className="wallet-balance">{balance} SepoliaETH</p>
                  {!provider && (
                    <button 
                      className="btn btn-success" 
                      onClick={() => connectMetaMask(account)}
                      style={{ marginTop: "0.5rem", fontSize: "0.9rem" }}
                    >
                      Connect MetaMask
                    </button>
                  )}
                </div>
              </div>
            </div>

            {message.text && (
              <div className={`alert alert-${message.type}`}>{message.text}</div>
            )}
          </>
        )}
      </div>

      {account && (
        <>
          <div className="card">
            <h2 className="card-header">🛒 Available Energy Listings</h2>
            {loading && (
              <div className="loading">
                <div className="spinner"></div>
              </div>
            )}
            {!loading && listings.length === 0 && (
              <p style={{ textAlign: "center", color: "#666", padding: "2rem" }}>
                No active listings available at the moment.
              </p>
            )}
            <div className="grid grid-2">
              {listings.map((listing) => (
                <div key={listing.id} className="listing-card">
                  <div className="listing-header">
                    <span className="energy-source">
                      {listing.energy_source === "Solar" && "🌞"}
                      {listing.energy_source === "Wind" && "💨"}
                      {listing.energy_source === "Hydro" && "💧"}
                      {listing.energy_source === "Geothermal" && "🌋"}
                      {listing.energy_source === "Biomass" && "🌿"}
                      {" "}{listing.energy_source}
                    </span>
                    <span className="status-badge status-active">Active</span>
                  </div>

                  <div className="info-row">
                    <span className="info-label">Provider:</span>
                    <span className="info-value">{listing.provider_name}</span>
                  </div>

                  <div className="info-row">
                    <span className="info-label">Energy Amount:</span>
                    <span className="info-value">{listing.energy_amount} kWh</span>
                  </div>

                  <div className="info-row">
                    <span className="info-label">Price per kWh:</span>
                    <span className="info-value">{listing.price_per_kwh} ETH</span>
                  </div>

                  <div className="info-row">
                    <span className="info-label">Total Price:</span>
                    <span className="info-value" style={{ fontSize: "1.2rem", fontWeight: "bold", color: "#667eea" }}>
                      {listing.total_price} SepoliaETH
                    </span>
                  </div>

                  <div className="info-row">
                    <span className="info-label">Duration:</span>
                    <span className="info-value">{listing.duration_hours} hours</span>
                  </div>

                  <button
                    className="btn btn-success"
                    onClick={() => buyEnergy(listing)}
                    disabled={loading}
                    style={{ width: "100%", marginTop: "1rem" }}
                  >
                    {loading ? "Processing..." : "Buy Energy"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="card-header">📜 My Purchase History</h2>
            {transactions.length === 0 ? (
              <p style={{ textAlign: "center", color: "#666", padding: "2rem" }}>
                No purchases yet.
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#f8f9fa", borderBottom: "2px solid #dee2e6" }}>
                      <th style={{ padding: "1rem", textAlign: "left" }}>Date</th>
                      <th style={{ padding: "1rem", textAlign: "left" }}>Provider</th>
                      <th style={{ padding: "1rem", textAlign: "left" }}>Energy Source</th>
                      <th style={{ padding: "1rem", textAlign: "right" }}>Amount (kWh)</th>
                      <th style={{ padding: "1rem", textAlign: "right" }}>Price (ETH)</th>
                      <th style={{ padding: "1rem", textAlign: "center" }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.id} style={{ borderBottom: "1px solid #dee2e6" }}>
                        <td style={{ padding: "1rem" }}>
                          {new Date(tx.created_at).toLocaleDateString()}
                        </td>
                        <td style={{ padding: "1rem" }}>{tx.provider_name}</td>
                        <td style={{ padding: "1rem" }}>{tx.energy_source}</td>
                        <td style={{ padding: "1rem", textAlign: "right" }}>
                          {tx.energy_amount}
                        </td>
                        <td style={{ padding: "1rem", textAlign: "right" }}>
                          {tx.price_paid}
                        </td>
                        <td style={{ padding: "1rem", textAlign: "center" }}>
                          <span className={`status-badge status-${tx.status}`}>
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
