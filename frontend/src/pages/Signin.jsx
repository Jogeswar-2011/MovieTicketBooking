
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Auth.css";
import axios from "axios";

function Signin() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const data = {
        name: formData.name,
        email: formData.email,
        phno: formData.phone,
        password: formData.password
      };

      const response = await axios.post(
        `${API_URL}/register/`,
        data
      );

      if (response.status === 201) {
        alert("Registration successful!");

        setFormData({
          name: "",
          email: "",
          phone: "",
          password: "",
          confirmPassword: ""
        });
      }

    } catch (error) {
      if (error.response) {
        console.log("Backend response:", error.response.data);

        const errors = error.response.data;

        Object.entries(errors).forEach(([field, messages]) => {
          const message = Array.isArray(messages)
            ? messages.join(", ")
            : typeof messages === "object"
              ? JSON.stringify(messages)
              : String(messages);

          alert(`${field}: ${message}`);
        });

      } else {
        console.error(error);
        alert("Network error. Please try again.");
      }
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-logo">FILMYGASM</h1>

        <h2>Create Account</h2>

        <p className="auth-subtitle">
          Sign up to book your favourite movies
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            pattern="[0-9]{10}"
            title="Enter a 10-digit phone number"
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            minLength="8"
            required
          />

          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />

          <button type="submit" className="auth-button">
            SIGN UP
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Signin;
