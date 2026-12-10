
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";
import "./Profile.css";

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phno: "",
  });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("accessToken");
    return {
      Authorization: `Bearer ${token}`,
    };
  };

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await api.get("profile/", {
          headers: getAuthHeaders(),
        });

        setUser(response.data);
        setFormData({
          name: response.data.name || "",
          email: response.data.email || "",
          phno: response.data.phno || "",
        });
      } catch (err) {
        console.error("Profile error:", err);

        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          setError("Your session has expired. Please log in again.");
        } else {
          setError("Unable to retrieve profile information.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setFormData({
      name: user.name || "",
      email: user.email || "",
      phno: user.phno || "",
    });

    setError("");
    setSuccess("");
    setEditing(true);
  };

  const handleCancel = () => {
    setFormData({
      name: user.name || "",
      email: user.email || "",
      phno: user.phno || "",
    });

    setEditing(false);
    setError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.patch(
        "profile/",
        {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phno: formData.phno.trim(),
        },
        {
          headers: getAuthHeaders(),
        }
      );

      setUser(response.data);

      setFormData({
        name: response.data.name || "",
        email: response.data.email || "",
        phno: response.data.phno || "",
      });

      setEditing(false);
      setSuccess("Your profile has been updated successfully!");
    } catch (err) {
      console.error("Profile update error:", err);

      const data = err.response?.data;

      if (data && typeof data === "object") {
        const firstError = Object.values(data).flat()[0];
        setError(
          typeof firstError === "string"
            ? firstError
            : "Unable to update your profile."
        );
      } else {
        setError("Unable to update your profile. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="profile-page profile-loading">
        <div className="profile-loader"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="profile-page">
        <div className="profile-card profile-error-card">
          <h2>Profile unavailable</h2>
          <p>{error}</p>
          <button
            className="profile-primary-btn"
            onClick={() => navigate("/login")}
          >
            LOGIN AGAIN
          </button>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const fullName =
    user.name ||
    `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
    user.username ||
    "Movie Lover";

  const displayName = editing ? formData.name : fullName;

  return (
    <div className="profile-page">

      <header className="profile-header">
        <h2 onClick={() => navigate("/")}>
          <span>🎬</span> FILMYGASM
        </h2>

        <button
          className="profile-home-btn"
          onClick={() => navigate("/")}
        >
          ← Back to Home
        </button>
      </header>

      <main className="profile-content">

        <div className="profile-heading">
          <span>YOUR ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and bookings.</p>
        </div>

        <div className="profile-card">

          <div className="profile-cover">
            <div className="profile-cover-content">
              <span className="profile-cover-tag">
                <span className="profile-live-dot"></span>
                FILMYGASM MEMBER
              </span>
              <h2>Your movie journey starts here.</h2>
            </div>

            <div className="profile-avatar">
              {displayName.charAt(0).toUpperCase() || "M"}
            </div>
          </div>

          <div className="profile-details">

            <div className="profile-name-section">
              <div>
                <h2>{fullName}</h2>
                <p className="profile-subtitle">
                  Welcome to your Filmygasm account
                </p>
              </div>

              {!editing && (
                <button
                  className="profile-edit-btn"
                  onClick={handleEdit}
                >
                  ✎ EDIT PROFILE
                </button>
              )}
            </div>

            {success && (
              <div className="profile-success">
                ✓ {success}
              </div>
            )}

            {error && (
              <div className="profile-error">
                {error}
              </div>
            )}

            {editing ? (
              <form onSubmit={handleSave} className="profile-form">

                <div className="profile-form-group">
                  <label>FULL NAME</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="profile-form-group">
                  <label>EMAIL ADDRESS</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="profile-form-group">
                  <label>PHONE NUMBER</label>
                  <input
                    type="tel"
                    name="phno"
                    value={formData.phno}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                  />
                </div>

                <div className="profile-form-actions">
                  <button
                    type="submit"
                    className="profile-primary-btn"
                    disabled={saving}
                  >
                    {saving ? "SAVING..." : "✓ SAVE CHANGES"}
                  </button>

                  <button
                    type="button"
                    className="profile-cancel-btn"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    CANCEL
                  </button>
                </div>

              </form>
            ) : (
              <div className="profile-info">

                <div className="profile-info-item">
                  <div className="profile-info-icon">👤</div>
                  <div>
                    <span>FULL NAME</span>
                    <strong>{fullName}</strong>
                  </div>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-icon">✉</div>
                  <div>
                    <span>EMAIL ADDRESS</span>
                    <strong>{user.email || "Not available"}</strong>
                  </div>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-icon">☎</div>
                  <div>
                    <span>PHONE NUMBER</span>
                    <strong>{user.phno || "Not available"}</strong>
                  </div>
                </div>

              </div>
            )}

            <div className="profile-divider"></div>

            <div className="profile-actions">

              <button
                className="profile-primary-btn"
                onClick={() => navigate("/my-bookings")}
              >
                🎟 MY BOOKINGS
              </button>

              <button
                className="profile-logout-btn"
                onClick={handleLogout}
              >
                ↪ LOGOUT
              </button>

            </div>

          </div>
        </div>

        <div className="profile-footer">
          <span>🎬</span>
          Enjoy every moment. Enjoy every movie.
        </div>

      </main>
    </div>
  );
}

export default Profile;
