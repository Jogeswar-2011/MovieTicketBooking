
import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axiosInstance";
import "./Home.css";

function Home() {
  const navigate = useNavigate();

  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("Visakhapatnam");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("accessToken")
  );

  // Fetch movies whenever selected city changes
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("movies/movies/", {
          params: {
            city: city
          }
        });

        const movieData = Array.isArray(response.data)
          ? response.data
          : response.data.results || [];

        setMovies(movieData);

      } catch (err) {
        console.error("Error fetching movies:", err);
        setError("Unable to load movies. Please try again.");
        setMovies([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [city]);

  // Update login state when returning to Home
  useEffect(() => {
    const checkLogin = () => {
      setIsLoggedIn(!!localStorage.getItem("accessToken"));
    };

    window.addEventListener("focus", checkLogin);

    return () => {
      window.removeEventListener("focus", checkLogin);
    };
  }, []);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    setIsLoggedIn(false);

    alert("Logged out successfully!");

    navigate("/login");
  };

  // Search movies
  const filteredMovies = movies.filter((movie) =>
    movie.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="home-page">

      {/* HEADER */}
      <header className="header">

        <div className="top-header">

          <Link to="/" className="logo">
            <span className="logo-icon">🎬</span>
            <span>Filmygasm</span>
          </Link>

          <div className="search-box">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search your favourite movies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="header-actions">

            {/* CITY SELECTION */}
            <select
              className="city-select"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              <option value="Vijayawada">Vijayawada</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Chennai">Chennai</option>
              <option value="Bangalore">Bangalore</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Visakhapatnam">Visakhapatnam</option>
            </select>

            {isLoggedIn ? (
              <>
                <button
                  className="profile-btn"
                  onClick={() => navigate("/profile")}
                >
                  👤 Profile
                </button>

                <button
                  className="logout-btn"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                className="profile-btn"
                onClick={() => navigate("/login")}
              >
                👤 Login
              </button>
            )}

          </div>
        </div>

        {/* NAVBAR */}
        <nav className="navbar">
          <Link to="/">HOME</Link>
          <a href="#cinema">MOVIES</a>

          {isLoggedIn && (
            <Link to="/my-bookings">MY BOOKINGS</Link>
          )}

          <a href="#about">ABOUT US</a>
          <a href="#help">CONTACT</a>
        </nav>

      </header>

      {/* HERO SECTION */}
      <main>

        <section className="hero-section">

          <div className="hero-overlay"></div>

          <div className="hero-content">

            <span className="hero-tag">
              YOUR CINEMA EXPERIENCE STARTS HERE
            </span>

            <h1>
              Movies Are Better
              <br />
              <span>On The Big Screen.</span>
            </h1>

            <p>
              Discover the latest blockbusters, explore your
              favourite movies and book your perfect seat
              with Filmygasm.
            </p>

            <button
              className="book-btn hero-btn"
              onClick={() =>
                document.getElementById("cinema")?.scrollIntoView({
                  behavior: "smooth"
                })
              }
            >
              EXPLORE MOVIES <span>→</span>
            </button>

          </div>

          <div className="hero-bottom">
            <span>YOUR MOVIE. YOUR MOMENT.</span>
            <span>01 / FILMYGASM</span>
          </div>

        </section>

        {/* MOVIES SECTION */}
        <section className="movies-section" id="cinema">

          <div className="section-heading">

            <div>
              <span className="section-tag">
                FIND YOUR NEXT FAVOURITE
              </span>

              <h2>NOW SHOWING</h2>

              <p>
                Discover the movies everyone is talking about.
              </p>
            </div>

            <span className="movie-count">
              {filteredMovies.length} MOVIES
            </span>

          </div>

          {loading ? (
            <div className="loading-message">
              Loading movies...
            </div>
          ) : error ? (
            <div className="loading-message">
              {error}
            </div>
          ) : (

            <div className="movie-grid">

              {filteredMovies.length > 0 ? (

                filteredMovies.map((movie) => (

                  <div className="movie-card" key={movie.id}>

                    <div className="poster-container">

                      <div className="movie-poster poster-placeholder">
                        🎬
                      </div>

                      <span className="movie-status">
                        NOW SHOWING
                      </span>

                      <div className="poster-title">
                        <h3>{movie.title}</h3>

                        <p>
                          {movie.language} | ⭐ {movie.rating}/10
                        </p>
                      </div>

                    </div>

                    <div className="movie-info">

                      <h3>{movie.title}</h3>

                      <p>
                        {movie.language} • {movie.duration} minutes
                      </p>

                      <button
                        className="book-btn"
                        onClick={() =>
                          navigate(`/movie/${movie.id}`, {
                            state: {
                              city: city
                            }
                          })
                        }
                      >
                        BOOK TICKETS <span>→</span>
                      </button>

                    </div>

                  </div>

                ))

              ) : (

                <div className="no-movies">
                  <h3>No movies found in {city}</h3>

                  <p>
                    There are currently no upcoming shows
                    available in this location.
                  </p>
                </div>

              )}

            </div>

          )}

          <div className="view-all">
            <button onClick={() => setSearch("")}>
              CLEAR SEARCH ↗
            </button>
          </div>

        </section>

        {/* CALL TO ACTION */}
        <section className="cta-section">

          <div>
            <span className="section-tag">
              READY FOR THE SHOW?
            </span>

            <h2>Your Next Movie Night Starts Here.</h2>

            <p>
              Find a movie, pick your seats and enjoy the experience.
            </p>
          </div>

          <button
            className="book-btn"
            onClick={() =>
              document.getElementById("cinema")?.scrollIntoView({
                behavior: "smooth"
              })
            }
          >
            BOOK YOUR TICKETS →
          </button>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer" id="about">

        <div className="footer-main">

          <div className="footer-brand">
            <h2>🎬 Filmygasm</h2>

            <p>
              Bringing people and movies together.
              Your ultimate movie ticket booking destination.
            </p>
          </div>

          <div className="footer-links">
            <h3>EXPLORE</h3>
            <Link to="/">Home</Link>
            <a href="#cinema">Movies</a>
            <Link to="/my-bookings">My Bookings</Link>
          </div>

          <div className="footer-links" id="help">
            <h3>SUPPORT</h3>
            <a href="#help">Contact Us</a>
            <a href="#help">FAQs</a>
            <a href="#about">About Us</a>
          </div>

          <div className="footer-links">
            <h3>ACCOUNT</h3>
            <Link to="/profile">My Profile</Link>
            <Link to="/login">Login</Link>
          </div>

        </div>

        <div className="footer-bottom">
          <p>© 2026 Filmygasm. All Rights Reserved.</p>
          <p>MADE FOR MOVIE LOVERS ♥</p>
        </div>

      </footer>

    </div>
  );
}

export default Home;
