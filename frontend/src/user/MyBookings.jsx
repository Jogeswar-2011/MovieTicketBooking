
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";
import "./UserPages.css";

function MyBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [screens, setScreens] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const [
          bookingRes,
          showtimeRes,
          movieRes,
          screenRes,
          theatreRes
        ] = await Promise.all([
          api.get("movies/bookings/my/"),
          api.get("movies/showtimes/"),
          api.get("movies/movies/"),
          api.get("movies/screens/"),
          api.get("movies/theatres/")
        ]);

        const getList = (res) =>
          Array.isArray(res.data)
            ? res.data
            : res.data.results || [];

        setBookings(getList(bookingRes));
        setShowtimes(getList(showtimeRes));
        setMovies(getList(movieRes));
        setScreens(getList(screenRes));
        setTheatres(getList(theatreRes));

      } catch (err) {
        console.error(err);

        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          setError("Please log in to view your bookings.");
        } else {
          setError("Unable to retrieve your bookings.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const getShowtime = (id) =>
    showtimes.find(
      (item) => String(item.id) === String(id)
    );

  const getMovie = (id) =>
    movies.find(
      (item) => String(item.id) === String(id)
    );

  const getScreen = (id) =>
    screens.find(
      (item) => String(item.id) === String(id)
    );

  const getTheatre = (screenId) => {
    const screen = getScreen(screenId);

    return screen
      ? theatres.find(
          (item) => String(item.id) === String(screen.theatre)
        )
      : null;
  };

  if (loading) {
    return (
      <div className="user-page">
        Loading your bookings...
      </div>
    );
  }

  return (
    <div className="user-page">

      <button
        className="back-btn"
        onClick={() => navigate("/")}
      >
        ← Home
      </button>

      <h1>My Bookings</h1>
      <p>View all your movie ticket bookings.</p>

      {error && (
        <div>
          <p className="error-text">{error}</p>

          <button
            className="primary-btn"
            onClick={() => navigate("/login")}
          >
            LOGIN
          </button>
        </div>
      )}

      {!error && bookings.length === 0 && (
        <div className="empty-bookings">
          <h2>No Bookings Yet</h2>
          <p>You haven't booked any movie tickets.</p>

          <button
            className="primary-btn"
            onClick={() => navigate("/")}
          >
            EXPLORE MOVIES
          </button>
        </div>
      )}

      {!error && bookings.map((booking) => {

        const showtime = getShowtime(booking.showtime);

        const movie = showtime
          ? getMovie(showtime.movie)
          : null;

        const screen = showtime
          ? getScreen(showtime.screen)
          : null;

        const theatre = showtime
          ? getTheatre(showtime.screen)
          : null;

        return (
          <div
            className="my-booking-card"
            key={booking.id}
          >

            <div className="booking-card-header">

              <h2>
                {movie?.title || "Movie information unavailable"}
              </h2>

              <span
                className={`status-${String(
                  booking.status
                ).toLowerCase()}`}
              >
                {booking.status}
              </span>

            </div>

            <p>
              <strong>Booking ID:</strong> {booking.booking_id}
            </p>

            <p>
              <strong>Theatre:</strong>{" "}
              {theatre?.name || "Unavailable"}
            </p>

            <p>
              <strong>Screen:</strong>{" "}
              {screen?.name || "Unavailable"}
            </p>

            <p>
              <strong>Showtime:</strong>{" "}
              {showtime
                ? new Date(showtime.start_time).toLocaleString("en-IN")
                : "Unavailable"}
            </p>

            <p>
              <strong>Booked Seats:</strong>{" "}
              {Array.isArray(booking.seats_booked)
                ? booking.seats_booked.join(", ")
                : "Unavailable"}
            </p>

            <p>
              <strong>Total Seats:</strong>{" "}
              {Array.isArray(booking.seats_booked)
                ? booking.seats_booked.length
                : 0}
            </p>

            <p>
              <strong>Total Amount:</strong>{" "}
              ₹{booking.total_price}
            </p>

            <p>
              <strong>Booked At:</strong>{" "}
              {new Date(booking.booked_at).toLocaleDateString("en-IN")}
            </p>

          </div>
        );
      })}

    </div>
  );
}

export default MyBookings;
