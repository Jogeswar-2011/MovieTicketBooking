
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axiosInstance";
import "./Admin.css";

function AdminDashboard() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filterDate, setFilterDate] = useState("");
  const [movieFilter, setMovieFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await api.get("movies/bookings/admin/");

      setBookings(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );
    } catch (err) {
  console.log("Status:", err.response?.status);
  console.log("Error:", err.response?.data);
  setError("Unable to load bookings.");
} finally {
      setLoading(false);
    }
  };

  // Unique movies for the dropdown
  const movies = useMemo(() => {
    return [
      ...new Map(
        bookings.map((booking) => [
          booking.movie_name,
          booking.movie_name
        ])
      ).values()
    ];
  }, [bookings]);

  // Apply filters
  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const bookingDate = booking.booked_at?.slice(0, 10);

      const matchesDate =
        !filterDate || bookingDate === filterDate;

      const matchesMovie =
        !movieFilter || booking.movie_name === movieFilter;

      const matchesStatus =
        !statusFilter || booking.status === statusFilter;

      const matchesSearch =
        !search ||
        booking.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
        booking.customer_email?.toLowerCase().includes(search.toLowerCase());

      return (
        matchesDate &&
        matchesMovie &&
        matchesStatus &&
        matchesSearch
      );
    });
  }, [bookings, filterDate, movieFilter, statusFilter, search]);

const totalTickets = filteredBookings.reduce(
  (total, booking) =>
    total + (Array.isArray(booking.seats) ? booking.seats.length : 1),
  0
);

  const totalRevenue = filteredBookings.reduce(
    (total, booking) =>
      total + Number(booking.total_amount || 0),
    0
  );

  const formatSeats = (seats) =>
    Array.isArray(seats) ? seats.join(", ") : seats || "-";

  return (
    <>
      <header className="admin-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to FILMYGASM Admin Panel</p>
        </div>
      </header>

      <section className="admin-welcome">
        <div>
          <p className="welcome-label">ADMIN CONTROL CENTER</p>
          <h2>Lights. Camera. Action!</h2>
          <p>Manage your movie booking platform.</p>
          <Link to="/admin/movies">Manage Movies →</Link>
        </div>
        <div className="welcome-icon">🎬</div>
      </section>

      <section className="daily-booking-section">
        <div className="content-heading">
          <div>
            <h2>Booking Overview</h2>
            <p>View and filter all ticket bookings</p>
          </div>
        </div>

        {/* FILTERS */}
        <div className="booking-filters">
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />

          <select
            value={movieFilter}
            onChange={(e) => setMovieFilter(e.target.value)}
          >
            <option value="">All Movies</option>
            {movies.map((movie) => (
              <option key={movie} value={movie}>
                {movie}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="booked">Booked</option>
            <option value="pending">Pending</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <input
            type="text"
            placeholder="Search customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button
            onClick={() => {
              setFilterDate("");
              setMovieFilter("");
              setStatusFilter("");
              setSearch("");
            }}
          >
            Clear Filters
          </button>
        </div>

        {/* STATISTICS */}
        <div className="admin-stats">
          <div className="stat-card">
            <p>Total Bookings</p>
            <h2>{filteredBookings.length}</h2>
          </div>

          <div className="stat-card">
            <p>Total Tickets</p>
            <h2>{totalTickets}</h2>
          </div>

          <div className="stat-card">
            <p>Total Revenue</p>
            <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
          </div>
        </div>

        {/* BOOKINGS TABLE */}
        <section className="admin-content">
          <div className="content-heading">
            <h2>Booking Details</h2>
            <span>{filteredBookings.length} records</span>
          </div>

          {loading ? (
            <p>Loading bookings...</p>
          ) : error ? (
            <p className="error-message">{error}</p>
          ) : filteredBookings.length === 0 ? (
            <p>No bookings found.</p>
          ) : (
            <div className="table-container">
              <table className="booking-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Movie</th>
                    <th>Theatre</th>
                    <th>Showtime</th>
                    <th>Seats</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Booked At</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>BK{booking.id}</td>
                      <td>
                        {booking.customer_name}
                        <br />
                        <small>{booking.customer_email}</small>
                      </td>
                      <td>{booking.movie_name}</td>
                      <td>{booking.theatre_name}</td>
                      <td>
                        {new Date(booking.show_time).toLocaleString("en-IN")}
                      </td>
                      <td>{formatSeats(booking.seats)}</td>
                      <td>
                        ₹{Number(booking.total_amount).toLocaleString("en-IN")}
                      </td>
                      <td>
                        <span className={`booking-status ${booking.status.toLowerCase()}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td>
                        {new Date(booking.booked_at).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>

      <section className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <Link to="/admin/movies">+ Add Movie</Link>
          <Link to="/admin/theatres">+ Add Theatre</Link>
          <Link to="/admin/showtimes">+ Add Showtime</Link>
          <Link to="/admin/users">View Users</Link>
        </div>
      </section>
    </>
  );
}

export default AdminDashboard;
