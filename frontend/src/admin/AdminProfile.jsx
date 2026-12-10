
import React, { useEffect, useState } from "react";
import api from "../api/axiosInstance";
import "./AdminProfile.css";

function AdminProfile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get("profile/");

      setProfile({
        name: response.data.name || "",
        email: response.data.email || "",
        phone: response.data.phone || response.data.phno || "",
      });
    } catch (err) {
      setError("Unable to load admin profile.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-profile-loading">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="admin-profile-page">

      <div className="admin-profile-header">
        <h1>Admin Profile</h1>
        <p>View your administrator account details.</p>
      </div>

      <div className="admin-profile-card">

        <div className="admin-profile-banner">
          <div className="admin-profile-avatar">
            {profile.name
              ? profile.name.charAt(0).toUpperCase()
              : "A"}
          </div>

          <div>
            <h2>{profile.name || "Administrator"}</h2>
            <span>Administrator</span>
          </div>
        </div>

        {error && (
          <p className="admin-profile-error">{error}</p>
        )}

        <div className="admin-profile-form">

          <div className="admin-profile-field">
            <label>Full Name</label>
            <input
              type="text"
              value={profile.name}
              readOnly
            />
          </div>

          <div className="admin-profile-field">
            <label>Email Address</label>
            <input
              type="email"
              value={profile.email}
              readOnly
            />
          </div>

          <div className="admin-profile-field">
            <label>Phone Number</label>
            <input
              type="text"
              value={profile.phone}
              readOnly
            />
          </div>

        </div>

      </div>
    </div>
  );
}

export default AdminProfile;
