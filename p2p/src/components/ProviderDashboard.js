import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";

export default function ProviderDashboard() {
  const [account, setAccount] = useState(null);
  const [userName, setUserName] = useState("");
  const [myListings, setMyListings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [formData, setFormData] = useState({
    energy_amount: "",
    price_per_kwh: "",
    duration_hours: "",
    energy_source: "Solar",
  });
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  const fetchData = async (wallet) => {
    try {
      const [listingsRes, transactionsRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/listings/provider/${wallet}`),
        axios.get(`${BACKEND_URL}/api/transactions/provider/${wallet}`),
      ]);

      setMyListings(listingsRes.data.listings || []);
      setTransactions(transactionsRes.data.transactions || []);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: "", type: "" });

    try {
      await axios.post(`${BACKEND_URL}/api/listings`, {
        ...formData,
        provider_wallet: account,
      });

      setMessage({ text: "Listing created successfully!", type: "success" });
      setShowForm(false);
      setFormData({
        energy_amount: "",
        price_per_kwh: "",
        duration_hours: "",
        energy_source: "Solar",
      });
      fetchData(account);
    } catch (err) {
      setMessage({
        text: err.response?.data?.error || "Failed to create listing",
        type: "error",
      });
    }
  };

  const cancelListing = async (listingId) => {
    try {
      await axios.put(`${BACKEND_URL}/api/listings/${listingId}/status`, {
        status: "cancelled",
      });
      setMessage({ text: "Listing cancelled successfully!", type: "success" });
      fetchData(account);
    } catch (err) {
      setMessage({ text: "Failed to cancel listing", type: "error" });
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
      // Allow access if user logged in as provider (userType is the login selection)
      if (user.userType !== "provider") {
        setMessage({ text: "Please login as a provider to access this page.", type: "error" });
        setTimeout(() => navigate("/login"), 2000);
        return;
      }
      setAccount(user.wallet);
      setUserName(user.name);
      fetchData(user.wallet);
    } catch (err) {
      console.error("Error parsing user data:", err);
      navigate("/login");
    }
  }, [navigate]);

  const totalRevenue = transactions
    .filter((tx) => tx.status === "confirmed")
    .reduce((sum, tx) => sum + parseFloat(tx.price_paid), 0);

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h1 className="card-header" style={{ marginBottom: 0 }}>🌞 Provider Dashboard</h1>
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
              <p style={{ opacity: 0.9, fontSize: "1.2rem", fontWeight: "bold" }}>Welcome, {userName}!</p>
              <p style={{ opacity: 0.9, marginTop: "1rem" }}>Provider Account:</p>
              <p className="wallet-address">{account}</p>
              <div style={{ marginTop: "1rem", display: "flex", gap: "2rem" }}>
                <div>
                  <p style={{ opacity: 0.9 }}>Total Listings:</p>
                  <p style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                    {myListings.length}
                  </p>
                </div>
                <div>
                  <p style={{ opacity: 0.9 }}>Total Revenue:</p>
                  <p style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                    {totalRevenue.toFixed(4)} SepoliaETH
                  </p>
                </div>
                <div>
                  <p style={{ opacity: 0.9 }}>Completed Sales:</p>
                  <p style={{ fontSize: "1.5rem", fontWeight: "bold" }}>
                    {transactions.filter((tx) => tx.status === "confirmed").length}
                  </p>
                </div>
              </div>
            </div>

            {message.text && (
              <div className={`alert alert-${message.type}`}>{message.text}</div>
            )}

            <button
              className="btn btn-success"
              onClick={() => setShowForm(!showForm)}
              style={{ marginTop: "1rem" }}
            >
              {showForm ? "Cancel" : "+ Create New Listing"}
            </button>

            {showForm && (
              <div style={{ marginTop: "2rem", background: "#f8f9fa", padding: "2rem", borderRadius: "10px" }}>
                <h3 style={{ marginBottom: "1.5rem" }}>Create Energy Listing</h3>
                <form onSubmit={handleSubmit}>
                  <div className="grid grid-2">
                    <div className="form-group">
                      <label className="form-label">Energy Source *</label>
                      <select
                        name="energy_source"
                        className="form-select"
                        value={formData.energy_source}
                        onChange={handleChange}
                        required
                      >
                        <option value="Solar">🌞 Solar</option>
                        <option value="Wind">💨 Wind</option>
                        <option value="Hydro">💧 Hydro</option>
                        <option value="Geothermal">🌋 Geothermal</option>
                        <option value="Biomass">🌿 Biomass</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Energy Amount (kWh) *</label>
                      <input
                        type="number"
                        name="energy_amount"
                        className="form-input"
                        value={formData.energy_amount}
                        onChange={handleChange}
                        step="0.01"
                        min="0.01"
                        required
                        placeholder="e.g., 100"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Price per kWh (SepoliaETH) *</label>
                      <input
                        type="number"
                        name="price_per_kwh"
                        className="form-input"
                        value={formData.price_per_kwh}
                        onChange={handleChange}
                        step="0.0001"
                        min="0.0001"
                        required
                        placeholder="e.g., 0.001"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Duration (hours) *</label>
                      <input
                        type="number"
                        name="duration_hours"
                        className="form-input"
                        value={formData.duration_hours}
                        onChange={handleChange}
                        min="1"
                        required
                        placeholder="e.g., 24"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <p style={{ color: "#666", fontSize: "0.9rem" }}>
                      Total Price: {" "}
                      <strong style={{ color: "#667eea", fontSize: "1.1rem" }}>
                        {formData.energy_amount && formData.price_per_kwh
                          ? (formData.energy_amount * formData.price_per_kwh).toFixed(4)
                          : "0.0000"}{" "}
                        SepoliaETH
                      </strong>
                    </p>
                  </div>

                  <button type="submit" className="btn btn-primary">
                    Create Listing
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </div>

      {account && (
        <>
          <div className="card">
            <h2 className="card-header">📋 My Listings</h2>
            {myListings.length === 0 ? (
              <p style={{ textAlign: "center", color: "#666", padding: "2rem" }}>
                No listings yet. Create your first listing above!
              </p>
            ) : (
              <div className="grid grid-2">
                {myListings.map((listing) => (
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
                      <span className={`status-badge status-${listing.status}`}>
                        {listing.status}
                      </span>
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
                      <span className="info-value" style={{ fontSize: "1.2rem", fontWeight: "bold", color: "#11998e" }}>
                        {listing.total_price} SepoliaETH
                      </span>
                    </div>

                    <div className="info-row">
                      <span className="info-label">Duration:</span>
                      <span className="info-value">{listing.duration_hours} hours</span>
                    </div>

                    <div className="info-row">
                      <span className="info-label">Created:</span>
                      <span className="info-value">
                        {new Date(listing.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    {listing.status === "active" && (
                      <button
                        className="btn btn-danger"
                        onClick={() => cancelListing(listing.id)}
                        style={{ width: "100%", marginTop: "1rem" }}
                      >
                        Cancel Listing
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="card-header">💰 Sales History</h2>
            {transactions.length === 0 ? (
              <p style={{ textAlign: "center", color: "#666", padding: "2rem" }}>
                No sales yet.
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#f8f9fa", borderBottom: "2px solid #dee2e6" }}>
                      <th style={{ padding: "1rem", textAlign: "left" }}>Date</th>
                      <th style={{ padding: "1rem", textAlign: "left" }}>Buyer</th>
                      <th style={{ padding: "1rem", textAlign: "left" }}>Energy Source</th>
                      <th style={{ padding: "1rem", textAlign: "right" }}>Amount (kWh)</th>
                      <th style={{ padding: "1rem", textAlign: "right" }}>Revenue (ETH)</th>
                      <th style={{ padding: "1rem", textAlign: "center" }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.id} style={{ borderBottom: "1px solid #dee2e6" }}>
                        <td style={{ padding: "1rem" }}>
                          {new Date(tx.created_at).toLocaleDateString()}
                        </td>
                        <td style={{ padding: "1rem" }}>{tx.buyer_name}</td>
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
