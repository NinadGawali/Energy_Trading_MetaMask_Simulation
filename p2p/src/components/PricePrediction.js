import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const PREDICTION_URL = process.env.REACT_APP_PREDICTION_URL || "http://localhost:5001";

export default function PricePrediction() {
  const [predictions, setPredictions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPredictions();
  }, []);

  const fetchPredictions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${PREDICTION_URL}/api/predict`);
      setPredictions(response.data);
    } catch (err) {
      console.error("Error fetching predictions:", err);
      setError("Failed to fetch price predictions. Make sure the Python service is running.");
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ["#667eea", "#11998e", "#f093fb", "#ffa500", "#38ef7d"];

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
          <p style={{ marginTop: "1rem", color: "#666" }}>
            Analyzing market data with AI...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="card">
          <div className="alert alert-error">{error}</div>
          <button className="btn btn-primary" onClick={fetchPredictions}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!predictions || predictions.predictions.length === 0) {
    return (
      <div className="container">
        <div className="card">
          <h1 className="card-header">📊 AI Price Predictions</h1>
          <div className="alert alert-info">
            {predictions?.market_summary || "No data available yet. Start trading to generate predictions!"}
          </div>
          <button className="btn btn-primary" onClick={fetchPredictions}>
            Refresh
          </button>
        </div>
      </div>
    );
  }

  const chartData = predictions.predictions.map((pred) => ({
    name: pred.energy_source,
    avgPrice: parseFloat(pred.avg_price_per_kwh) || 0,
    minPrice: parseFloat(pred.predicted_price_range?.min) || 0,
    maxPrice: parseFloat(pred.predicted_price_range?.max) || 0,
  }));

  const pieData = predictions.predictions.map((pred) => ({
    name: pred.energy_source,
    value: parseFloat(pred.avg_price_per_kwh) || 0,
  }));

  return (
    <div className="container">
      <div className="card">
        <h1 className="card-header">🤖 AI-Powered Price Predictions</h1>
        <div className="alert alert-info">
          Powered by Google Gemini AI | Data Points: {predictions.data_points}
        </div>
        <button
          className="btn btn-primary"
          onClick={fetchPredictions}
          style={{ marginTop: "1rem" }}
        >
          🔄 Refresh Predictions
        </button>
      </div>

      <div className="card">
        <h2 className="card-header">📈 Price Analysis by Energy Source</h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis label={{ value: "Price (ETH)", angle: -90, position: "insideLeft" }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="avgPrice" fill="#667eea" name="Avg Price" />
            <Bar dataKey="minPrice" fill="#11998e" name="Min Price" />
            <Bar dataKey="maxPrice" fill="#f093fb" name="Max Price" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2 className="card-header">📊 Price Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value.toFixed(4)}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="card-header">💡 Market Insights</h2>
          <div style={{ padding: "1rem" }}>
            <div style={{ marginBottom: "1.5rem" }}>
              <h4 style={{ color: "#667eea", marginBottom: "0.5rem" }}>
                📝 Market Summary
              </h4>
              <p style={{ lineHeight: "1.6", color: "#666" }}>
                {predictions.market_summary}
              </p>
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <h4 style={{ color: "#11998e", marginBottom: "0.5rem" }}>
                🔔 Best Time to Sell
              </h4>
              <p style={{ lineHeight: "1.6", color: "#666" }}>
                {predictions.best_time_to_sell}
              </p>
            </div>

            <div>
              <h4 style={{ color: "#f093fb", marginBottom: "0.5rem" }}>
                🛒 Best Time to Buy
              </h4>
              <p style={{ lineHeight: "1.6", color: "#666" }}>
                {predictions.best_time_to_buy}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-header">🎯 Energy Source Recommendations</h2>
        <div className="grid grid-2">
          {predictions.predictions.map((pred, index) => (
            <div
              key={index}
              style={{
                background: "#f8f9fa",
                padding: "1.5rem",
                borderRadius: "10px",
                borderLeft: `5px solid ${COLORS[index % COLORS.length]}`,
              }}
            >
              <h3 style={{ color: COLORS[index % COLORS.length], marginBottom: "1rem" }}>
                {pred.energy_source === "Solar" && "🌞"}
                {pred.energy_source === "Wind" && "💨"}
                {pred.energy_source === "Hydro" && "💧"}
                {pred.energy_source === "Geothermal" && "🌋"}
                {pred.energy_source === "Biomass" && "🌿"}
                {" "}{pred.energy_source}
              </h3>

              <div className="info-row">
                <span className="info-label">Average Price:</span>
                <span className="info-value">
                  {pred.avg_price_per_kwh} ETH/kWh
                </span>
              </div>

              <div className="info-row">
                <span className="info-label">Price Range:</span>
                <span className="info-value">
                  {pred.predicted_price_range?.min} - {pred.predicted_price_range?.max} ETH
                </span>
              </div>

              <div className="info-row">
                <span className="info-label">Trend:</span>
                <span
                  className="info-value"
                  style={{
                    color:
                      pred.trend === "increasing"
                        ? "#11998e"
                        : pred.trend === "decreasing"
                        ? "#eb3349"
                        : "#667eea",
                    fontWeight: "bold",
                  }}
                >
                  {pred.trend === "increasing" && "📈"}
                  {pred.trend === "decreasing" && "📉"}
                  {pred.trend === "stable" && "➡️"}
                  {" "}{pred.trend}
                </span>
              </div>

              <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "2px solid #dee2e6" }}>
                <p style={{ fontSize: "0.9rem", color: "#666", fontWeight: "600" }}>
                  AI Recommendation:
                </p>
                <p style={{ marginTop: "0.5rem", lineHeight: "1.6", color: "#333" }}>
                  {pred.recommendation}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white" }}>
        <h3 style={{ marginBottom: "1rem" }}>ℹ️ About AI Predictions</h3>
        <p style={{ lineHeight: "1.8", opacity: 0.95 }}>
          These predictions are generated by Google Gemini AI (gemini-2.0-flash-exp) based on historical
          trading data from the platform. The AI analyzes patterns in energy pricing,
          market trends, and provider behavior to provide intelligent recommendations.
          Use these insights to make informed decisions about when to buy or sell
          renewable energy.
        </p>
      </div>
    </div>
  );
}
