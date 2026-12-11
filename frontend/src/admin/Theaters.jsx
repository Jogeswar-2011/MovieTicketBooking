
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Manage.css";

const API = "https://movieticketbooking-4v37.onrender.com/api/movies/";

function Theaters() {
  const [theaters, setTheaters] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    city: "",
    address: ""
  });

  const token = localStorage.getItem("accessToken");

  const fetchTheaters = async () => {
    try {
      const response = await axios.get(`${API}theatres/`);
      setTheaters(response.data);
    } catch (error) {
      console.error("Error fetching theatres:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTheaters();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API}theatres/add/`, form, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      alert("Theatre added successfully!");

      setForm({ name: "", city: "", address: "" });
      fetchTheaters();
    } catch (error) {
      console.error(error.response?.data || error);
      alert("Could not add theatre.");
    }
  };

  return (
    <div className="manage-page">
      <h1>Manage Theatres</h1>

      <form className="manage-form" onSubmit={handleSubmit}>
        <h2>Add New Theatre</h2>

        <input name="name" placeholder="Theatre name"
          value={form.name} onChange={handleChange} required />

        <input name="city" placeholder="City"
          value={form.city} onChange={handleChange} required />

        <textarea name="address" placeholder="Full address"
          value={form.address} onChange={handleChange} required />

        <button type="submit">Add Theatre</button>
      </form>

      <section className="manage-list">
        <h2>All Theatres</h2>

        {loading ? <p>Loading theatres...</p> :
          theaters.length === 0 ? <p>No theatres available.</p> :
            theaters.map((theater) => (
              <div className="manage-item" key={theater.id}>
                <h3>{theater.name}</h3>
                <p>City: {theater.city}</p>
                <p>Address: {theater.address}</p>
              </div>
            ))
        }
      </section>
    </div>
  );
}

export default Theaters;
