import React, { useState, useEffect } from "react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";

export default function Marketplace() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/listings`);
      setListings(response.data.listings || []);
    } catch (err) {
      console.error("Error fetching listings:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredListings =
    filter === "all"
      ? listings
      : listings.filter((l) => l.energy_source === filter);

  const energySources = ["Solar", "Wind", "Hydro", "Geothermal", "Biomass"];

  return (
    <div className="container">
      <div className="card">
        <h1 className="card-header">🛍️ Energy Marketplace</h1>
        <p style={{ fontSize: "1.1rem", color: "#666", marginBottom: "2rem" }}>
          Browse available renewable energy listings from verified providers
        </p>

        <div style={{ marginBottom: "2rem" }}>
          <label style={{ marginRight: "1rem", fontWeight: "600" }}>
            Filter by Energy Source:
          </label>
          <select
            className="form-select"
            style={{ width: "auto", display: "inline-block" }}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Sources</option>
            {energySources.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: "center", color: "#666", padding: "2rem" }}>
            No listings available for the selected filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-3">
          {filteredListings.map((listing) => (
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

              <div style={{ marginBottom: "1rem" }}>
                <p style={{ fontSize: "0.9rem", color: "#666" }}>Provider:</p>
                <p style={{ fontWeight: "600", color: "#333" }}>
                  {listing.provider_name}
                </p>
              </div>

              <div className="info-row">
                <span className="info-label">Energy:</span>
                <span className="info-value">{listing.energy_amount} kWh</span>
              </div>

              <div className="info-row">
                <span className="info-label">Price/kWh:</span>
                <span className="info-value">{listing.price_per_kwh} ETH</span>
              </div>

              <div className="info-row">
                <span className="info-label">Duration:</span>
                <span className="info-value">{listing.duration_hours}h</span>
              </div>

              <div
                style={{
                  marginTop: "1rem",
                  paddingTop: "1rem",
                  borderTop: "2px solid #f0f0f0",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.9rem", color: "#666" }}>
                    Total Price:
                  </span>
                  <span
                    style={{
                      fontSize: "1.3rem",
                      fontWeight: "bold",
                      color: "#667eea",
                    }}
                  >
                    {listing.total_price} ETH
                  </span>
                </div>
              </div>

              <div style={{ marginTop: "1rem", fontSize: "0.85rem", color: "#999" }}>
                Listed: {new Date(listing.created_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ marginTop: "2rem" }}>
        <h3 style={{ marginBottom: "1rem", color: "#1e3c72" }}>
          💡 How to Buy Energy
        </h3>
        <ol style={{ lineHeight: "2", color: "#666" }}>
          <li>Connect your MetaMask wallet (Sepolia testnet)</li>
          <li>Register as a buyer or ensure you're already registered</li>
          <li>Go to the Buyer Dashboard to purchase energy</li>
          <li>Select a listing and click "Buy Energy"</li>
          <li>Confirm the transaction in MetaMask</li>
          <li>Energy will be transferred once the transaction is confirmed</li>
        </ol>
      </div>
    </div>
  );
}
