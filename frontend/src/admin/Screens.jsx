
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Manage.css";

const API = "https://movieticketbooking-4v37.onrender.com/api/movies/";

function Screens() {
  const [screens, setScreens] = useState([]);
  const [theaters, setTheaters] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    theatre: "",
    name: "",
    total_seats: ""
  });

  const token = localStorage.getItem("accessToken");

  const fetchData = async () => {
    try {
      const [screenResponse, theaterResponse] = await Promise.all([
        axios.get(`${API}screens/`),
        axios.get(`${API}theatres/`)
      ]);

      setScreens(screenResponse.data);
      setTheaters(theaterResponse.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Access Token:", token);
    try {
      await axios.post(`${API}screens/add/`, {
        ...form,
        total_seats: Number(form.total_seats)
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      alert("Screen added successfully!");

      setForm({ theatre: "", name: "", total_seats: "" });
      fetchData();
    } catch (error) {
      console.error(error.response?.data || error);
      alert("Could not add screen.");
    }
  };

  return (
    <div className="manage-page">
      <h1>Manage Screens</h1>

      <form className="manage-form" onSubmit={handleSubmit}>
        <h2>Add New Screen</h2>

        <label>Select Theatre</label>
        <select name="theatre" value={form.theatre}
          onChange={handleChange} required>
          <option value="">Select Theatre</option>
          {theaters.map((theater) => (
            <option key={theater.id} value={theater.id}>
              {theater.name} - {theater.city}
            </option>
          ))}
        </select>

        <input name="name" placeholder="Screen name (e.g. Screen 1)"
          value={form.name} onChange={handleChange} required />

        <input type="number" name="total_seats"
          placeholder="Total seats"
          value={form.total_seats} onChange={handleChange}
          min="1" required />

        <button type="submit">Add Screen</button>
      </form>

      <section className="manage-list">
        <h2>All Screens</h2>

        {loading ? <p>Loading screens...</p> :
          screens.length === 0 ? <p>No screens available.</p> :
            screens.map((screen) => (
              <div className="manage-item" key={screen.id}>
                <h3>{screen.name}</h3>
                <p>Theatre ID: {screen.theatre}</p>
                <p>Total Seats: {screen.total_seats}</p>
              </div>
            ))
        }
      </section>
    </div>
  );
}

export default Screens;
