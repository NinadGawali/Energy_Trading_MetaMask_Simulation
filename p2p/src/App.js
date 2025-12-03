import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import "./App.css";
import Home from "./components/Home";
import Login from "./components/Login";
import ProviderDashboard from "./components/ProviderDashboard";
import BuyerDashboard from "./components/BuyerDashboard";
import Marketplace from "./components/Marketplace";
import PricePrediction from "./components/PricePrediction";
import UserRegistration from "./components/UserRegistration";

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <Link to="/" className="nav-logo">
              ⚡ GreenEnergy P2P
            </Link>
            <ul className="nav-menu">
              <li className="nav-item">
                <Link to="/" className="nav-link">Home</Link>
              </li>
              <li className="nav-item">
                <Link to="/marketplace" className="nav-link">Marketplace</Link>
              </li>
              <li className="nav-item">
                <Link to="/login" className="nav-link">Login</Link>
              </li>
              <li className="nav-item">
                <Link to="/register" className="nav-link">Register</Link>
              </li>
              <li className="nav-item">
                <Link to="/predictions" className="nav-link">Price Predictions</Link>
              </li>
            </ul>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<UserRegistration />} />
          <Route path="/provider" element={<ProviderDashboard />} />
          <Route path="/buyer" element={<BuyerDashboard />} />
          <Route path="/predictions" element={<PricePrediction />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
