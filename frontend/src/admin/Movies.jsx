import React, { useState, useEffect } from "react";
import "./Manage.css";
import api from "../api/axiosInstance";

const API = "movies/";

function Movies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
  title: "",
  description: "",
  release_date: "",
  duration: "",
  cast: "",
  language: "",
  rating: ""
});

  const token = localStorage.getItem("accessToken");

  const fetchMovies = async () => {
  try {
    const response = await api.get(`${API}movies/`);
    setMovies(response.data);
  } catch (error) {
    console.error("Error fetching movies:", error.response?.data || error.message);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchMovies();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    await api.post(`${API}movies/add/`, form);

    alert("Movie added successfully!");

    setForm({
      title: "",
      description: "",
      release_date: "",
      duration: "",
      cast: ""
    });

    fetchMovies();

  } catch (error) {
    console.log("Status:", error.response?.status);
    console.log("Validation errors:", error.response?.data);

    alert("Could not add movie.");
  }
};

  return (
    <div className="manage-page">
      <h1>Manage Movies</h1>

      <form className="manage-form" onSubmit={handleSubmit}>
        <h2>Add New Movie</h2>

        <input name="title" placeholder="Movie title"
          value={form.title} onChange={handleChange} required />

        <textarea name="description" placeholder="Description"
          value={form.description} onChange={handleChange} required />

        <label>Release Date</label>
        <input type="date" name="release_date"
          value={form.release_date} onChange={handleChange} required />

        <input type="number" name="duration"
          placeholder="Duration in minutes"
          value={form.duration} onChange={handleChange} required />
        <input
  type="text"
  placeholder="Enter movie language"
  value={form.language}
  onChange={(e) =>
    setForm({ ...form, language: e.target.value })
  }
/>

<input
  type="number"
  step="0.1"
  min="0"
  max="10"
  placeholder="Enter rating (0-10)"
  value={form.rating}
  onChange={(e) =>
    setForm({ ...form, rating: e.target.value })
  }
/>

        <textarea name="cast" placeholder="Cast"
          value={form.cast} onChange={handleChange} required />

        <button type="submit">Add Movie</button>
      </form>

      <section className="manage-list">
        <h2>All Movies</h2>

        {loading ? <p>Loading movies...</p> :
          movies.length === 0 ? <p>No movies available.</p> :
            movies.map((movie) => (
              <div className="manage-item" key={movie.id}>
                <h3>{movie.title}</h3>
                <p>{movie.description}</p>
                <p>Release: {movie.release_date}</p>
                <p>Duration: {movie.duration} minutes</p>
                <p>Cast: {movie.cast}</p>
              </div>
            ))
        }
      </section>
    </div>
  );
}

export default Movies;
