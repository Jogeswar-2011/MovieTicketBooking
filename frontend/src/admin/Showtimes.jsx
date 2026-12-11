
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Manage.css";

const API = "https://movieticketbooking-4v37.onrender.com/api/movies/";

function Showtimes() {
  const [showtimes, setShowtimes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [screens, setScreens] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    movie: "",
    screen: "",
    start_time: "",
    ticket_price: ""
  });

  const token = localStorage.getItem("accessToken");

  const fetchData = async () => {
    try {
      const [showtimeResponse, movieResponse, screenResponse] =
        await Promise.all([
          axios.get(`${API}showtimes/`),
          axios.get(`${API}movies/`),
          axios.get(`${API}screens/`)
        ]);

      setShowtimes(showtimeResponse.data);
      setMovies(movieResponse.data);
      setScreens(screenResponse.data);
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

    try {
      await axios.post(`${API}showtimes/add/`, {
        ...form,
        ticket_price: Number(form.ticket_price)
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      alert("Showtime added successfully!");

      setForm({
        movie: "",
        screen: "",
        start_time: "",
        ticket_price: ""
      });

      fetchData();
    } catch (error) {
      console.error(error.response?.data || error);
      alert("Could not add showtime.");
    }
  };

  return (
    <div className="manage-page">
      <h1>Manage Showtimes</h1>

      <form className="manage-form" onSubmit={handleSubmit}>
        <h2>Add New Showtime</h2>

        <label>Select Movie</label>
        <select name="movie" value={form.movie}
          onChange={handleChange} required>
          <option value="">Select Movie</option>
          {movies.map((movie) => (
            <option key={movie.id} value={movie.id}>
              {movie.title}
            </option>
          ))}
        </select>

        <label>Select Screen</label>
        <select name="screen" value={form.screen}
          onChange={handleChange} required>
          <option value="">Select Screen</option>
          {screens.map((screen) => (
            <option key={screen.id} value={screen.id}>
              {screen.name} (Theatre ID: {screen.theatre})
            </option>
          ))}
        </select>

        <label>Date and Time</label>
        <input type="datetime-local" name="start_time"
          value={form.start_time} onChange={handleChange} required />

        <input type="number" name="ticket_price"
          placeholder="Ticket price"
          value={form.ticket_price} onChange={handleChange}
          min="1" step="0.01" required />

        <button type="submit">Add Showtime</button>
      </form>

      <section className="manage-list">
        <h2>All Showtimes</h2>

        {loading ? <p>Loading showtimes...</p> :
          showtimes.length === 0 ? <p>No showtimes available.</p> :
            showtimes.map((showtime) => (
              <div className="manage-item" key={showtime.id}>
                <h3>Showtime #{showtime.id}</h3>
                <p>Movie ID: {showtime.movie}</p>
                <p>Screen ID: {showtime.screen}</p>
                <p>Start: {showtime.start_time}</p>
                <p>Ticket Price: ₹{showtime.ticket_price}</p>
              </div>
            ))
        }
      </section>
    </div>
  );
}

export default Showtimes;
