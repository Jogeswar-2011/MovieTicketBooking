import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./Admin.css";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(
        "https://movieticketbooking-4v37.onrender.com/api/login/",
        {
          email,
          password
        }
      );

      const access = response.data.access;
      const refresh = response.data.refresh;

      const profileResponse = await axios.get(
        "https://movieticketbooking-4v37.onrender.com/api/profile/",
        {
          headers: {
            Authorization: `Bearer ${access}`
          }
        }
      );

      if (!profileResponse.data.is_staff) {
        alert("Access denied! Admin account required.");
        return;
      }

      // Step 3: Store tokens only after admin verification
      localStorage.setItem("accessToken", response.data.access);
      localStorage.setItem("refreshToken", response.data.refresh);

      alert("Admin login successful!");

      navigate("/admin/dashboard");

    } catch (error) {
      console.log("Admin login error:", error.response?.data);

      alert(
        error.response?.data?.detail ||
        "Admin login failed. Check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-container">

      <div className="admin-login-card">

        <h1 className="admin-login-logo">
          FILMY<span>GASM</span>
        </h1>

        <div className="admin-login-icon">🎬</div>

        <h2>Admin Portal</h2>

        <p className="admin-login-subtitle">
          Sign in to manage your movie booking platform
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >
            {loading ? "PLEASE WAIT..." : "LOGIN AS ADMIN"}
          </button>

        </form>

        <div className="admin-login-footer">
          <Link to="/login">Customer Login</Link>
          <Link to="/">Back to Home</Link>
        </div>

      </div>

    </div>
  );
}

export default AdminLogin;
