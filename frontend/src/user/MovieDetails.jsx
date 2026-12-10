
import React, { useEffect, useState } from "react";
import {
  useParams,
  useNavigate,
  useLocation
} from "react-router-dom";

import api from "../api/axiosInstance";
import "./UserPages.css";

function MovieDetails() {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Receive selected city from Home
  const city = location.state?.city || "Vijayawada";

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const response = await api.get(`movies/movie/${movieId}/`);
        setMovie(response.data);
      } catch (err) {
        console.error(err);
        setError("Unable to load movie details.");
      } finally {
        setLoading(false);
      }
    };

    fetchMovie();
  }, [movieId]);

  if (loading) {
    return <div className="user-page">Loading movie...</div>;
  }

  if (error) {
    return <div className="user-page">{error}</div>;
  }

  if (!movie) {
    return <div className="user-page">Movie not found.</div>;
  }

  return (
    <div className="user-page">

      <button
        className="back-btn"
        onClick={() => navigate("/")}
      >
        ← Back to Home
      </button>

      <div className="details-card">

        <div className="details-poster">🎬</div>

        <div className="details-content">

          <h1>{movie.title}</h1>

          <p className="movie-rating">
            ⭐ {movie.rating}/10
          </p>

          <p>
            <strong>Language:</strong> {movie.language}
          </p>

          <p>
            <strong>Duration:</strong> {movie.duration} minutes
          </p>

          <p>
            <strong>Release Date:</strong> {movie.release_date}
          </p>

          <p>
            <strong>Cast:</strong> {movie.cast}
          </p>

          <h3>About the Movie</h3>

          <p>{movie.description}</p>

          <button
            className="primary-btn"
            onClick={() =>
              navigate(`/theatres/${movie.id}`, {
                state: {
                  city: city
                }
              })
            }
          >
            SELECT THEATRE
          </button>

        </div>
      </div>
    </div>
  );
}

export default MovieDetails;
