
import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = {
      email: email,
      password: password
    };

    try {
      const response = await axios.post(
        "https://movieticketbooking-4v37.onrender.com/api/login/",
        data
      );

      if (response.status === 200) {
        // Store JWT tokens
        localStorage.setItem("accessToken", response.data.access);
        localStorage.setItem("refreshToken", response.data.refresh);

        alert("Login successful!");

        setEmail("");
        setPassword("");

        navigate("/");
      }

    } catch (error) {
      console.log("Login error:", error.response?.data);

      alert(
        error.response?.data?.detail ||
        "Login failed! Please check your credentials."
      );
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">

        <h1 className="auth-logo">FILMYGASM</h1>

        <h2>Welcome Back!</h2>

        <p className="auth-subtitle">
          Login to continue booking your tickets
        </p>

        <form onSubmit={handleSubmit}>

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="auth-button">
            LOGIN
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/signin">Sign Up</Link>
        </p>

        <Link to="/" className="back-home">
          ← Back to Home
        </Link>

      </div>
    </div>
  );
}

export default Login;
