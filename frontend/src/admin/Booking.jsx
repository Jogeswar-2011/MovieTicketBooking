
import React, { useState, useEffect } from "react";
import api from "../api/axiosInstance";
import "./Booking.css";

function Booking() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await api.get("movies/bookings/admin/");

        setBookings(
          Array.isArray(response.data)
            ? response.data
            : response.data.results || []
        );

      } catch (error) {
        console.error(
          "Booking error:",
          error.response?.data || error.message
        );

        setError("Unable to load bookings. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  if (loading) {
    return <h2 className="booking-loading">Loading bookings...</h2>;
  }

  if (error) {
    return <h2 className="booking-error">{error}</h2>;
  }

  const formatSeats = (seats) => {
    return Array.isArray(seats) ? seats.join(", ") : seats || "-";
  };

  return (
    <div className="booking-page">

      <div className="booking-header">
        <h1>Booking Management</h1>
        <p>View and manage all customer bookings.</p>
      </div>

      <div className="booking-table-container">
        <table className="booking-admin-table">

          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Customer</th>
              <th>Email</th>
              <th>Movie</th>
              <th>Theatre</th>
              <th>Screen</th>
              <th>Showtime</th>
              <th>Seats</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Booked At</th>
            </tr>
          </thead>

          <tbody>
            {bookings.length > 0 ? (
              bookings.map((booking) => (
                <tr key={booking.id}>

                  <td>BK{booking.id}</td>

                  <td>{booking.customer_name}</td>

                  <td>{booking.customer_email}</td>

                  <td>{booking.movie_name}</td>

                  <td>{booking.theatre_name}</td>

                  <td>{booking.screen_name}</td>

                  <td>
                    {booking.show_time
                      ? new Date(booking.show_time).toLocaleString("en-IN")
                      : "-"}
                  </td>

                  <td>{formatSeats(booking.seats)}</td>

                  <td>
                    ₹{Number(booking.total_amount).toLocaleString("en-IN")}
                  </td>

                  <td>
                    <span
                      className={`booking-status ${booking.status}`}
                    >
                      {booking.status}
                    </span>
                  </td>

                  <td>
                    {booking.booked_at
                      ? new Date(booking.booked_at).toLocaleDateString("en-IN")
                      : "-"}
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="11" className="no-bookings">
                  No bookings found.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </div>
  );
}

export default Booking;
