
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";
import "./UserPages.css";

function SeatSelection() {
  const { showtimeId } = useParams();
  const navigate = useNavigate();

  const [showtime, setShowtime] = useState(null);
  const [screen, setScreen] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("accessToken");

  // Handle normal arrays and paginated API responses.
  const getArray = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    return [];
  };

  // Fetch showtime, screen and booked seats.
  useEffect(() => {
    let active = true;

    const fetchShowtime = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          showtimesResponse,
          screensResponse,
          bookedResponse,
        ] = await Promise.all([
          api.get("movies/showtimes/"),
          api.get("movies/screens/"),
          api.get(
            `movies/showtimes/${showtimeId}/booked-seats/`
          ),
        ]);

        if (!active) return;

        const showtimes = getArray(showtimesResponse.data);
        const screens = getArray(screensResponse.data);

        const currentShowtime = showtimes.find(
          (item) => String(item.id) === String(showtimeId)
        );

        if (!currentShowtime) {
          setError("Showtime not found.");
          return;
        }

        setShowtime(currentShowtime);

        const screenId =
          typeof currentShowtime.screen === "object"
            ? currentShowtime.screen?.id
            : currentShowtime.screen;

        const currentScreen = screens.find(
          (item) => String(item.id) === String(screenId)
        );

        setScreen(
          currentScreen ||
            (typeof currentShowtime.screen === "object"
              ? currentShowtime.screen
              : null)
        );

        const bookedData = bookedResponse.data;

        const seats = Array.isArray(bookedData)
          ? bookedData
          : bookedData?.booked_seats ||
            bookedData?.seats ||
            [];

        setBookedSeats(seats);
      } catch (err) {
        console.error("Error fetching seat details:", err);

        if (active) {
          setError(
            err.response?.data?.error ||
              err.response?.data?.detail ||
              "Unable to load seat details. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchShowtime();

    return () => {
      active = false;
    };
  }, [showtimeId]);

  // Seat configuration.
  const totalSeats = Number(screen?.total_seats) || 100;
  const seatsPerRow = 10;
  const seatsPerSide = 5;
  const totalRows = Math.ceil(totalSeats / seatsPerRow);

  // Generate rows of seats.
  const seatRows = [];

  for (let row = 0; row < totalRows; row++) {
    const rowName = String.fromCharCode(65 + row);

    const rowSeats = [];

    for (let column = 1; column <= seatsPerRow; column++) {
      const seatNumber = row * seatsPerRow + column;

      if (seatNumber > totalSeats) break;

      rowSeats.push(`${rowName}${column}`);
    }

    seatRows.push({
      rowName,
      leftSeats: rowSeats.slice(0, seatsPerSide),
      rightSeats: rowSeats.slice(seatsPerSide),
    });
  }

  // Select or unselect seats.
  const toggleSeat = (seat) => {
    if (bookedSeats.includes(seat) || booking) {
      return;
    }

    setSelectedSeats((previousSeats) => {
      if (previousSeats.includes(seat)) {
        return previousSeats.filter(
          (item) => item !== seat
        );
      }

      return [...previousSeats, seat];
    });
  };

  const ticketPrice = Number(showtime?.ticket_price) || 0;
  const totalAmount = selectedSeats.length * ticketPrice;

  // Create booking after user confirmation.
  const handleBooking = async () => {
    setError("");

    if (!token) {
      alert("Please login to book tickets.");
      navigate("/login");
      return;
    }

    if (selectedSeats.length === 0) {
      setError("Please select at least one seat.");
      return;
    }

    const confirmed = window.confirm(
      `Confirm booking for ${selectedSeats.join(", ")}?\n\n` +
        `Total Amount: ₹${totalAmount.toFixed(2)}`
    );

    // Do not create a booking if the user clicks Cancel.
    if (!confirmed) {
      return;
    }

    try {
      setBooking(true);

      const response = await api.post(
        "movies/bookings/create/",
        {
          showtime: showtime.id,
          seats_booked: selectedSeats,
          total_price: totalAmount,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Booking confirmed successfully!");

      navigate("/my-bookings", {
        state: {
          booking: response.data,
        },
      });
    } catch (err) {
      console.error("Booking error:", err);

      if (err.response?.status === 409) {
        alert(
          "Some selected seats have already been booked. Please select different seats."
        );

        // Refresh booked seats.
        try {
          const response = await api.get(
            `movies/showtimes/${showtimeId}/booked-seats/`
          );

          const data = response.data;

          const updatedSeats = Array.isArray(data)
            ? data
            : data?.booked_seats ||
              data?.seats ||
              [];

          setBookedSeats(updatedSeats);
          setSelectedSeats([]);
        } catch (refreshError) {
          console.error(
            "Could not refresh booked seats:",
            refreshError
          );
        }
      } else {
        setError(
          err.response?.data?.error ||
            err.response?.data?.detail ||
            "Booking failed. Please try again."
        );
      }
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="user-page">
        <h2>Loading seat details...</h2>
      </div>
    );
  }

  if (error && !showtime) {
    return (
      <div className="user-page">
        <p className="error-text">{error}</p>

        <button
          className="back-btn"
          onClick={() => navigate(-1)}
        >
          Go Back
        </button>
      </div>
    );
  }

  if (!showtime) {
    return (
      <div className="user-page">
        <h2>Showtime not found.</h2>
      </div>
    );
  }

  return (
    <div className="user-page seat-selection-page">

      <button
        className="back-btn"
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>

      <div className="seat-header">
        <h1>Select Your Seats</h1>

        <p>
          Screen: {screen?.name || "Screen"}
        </p>

        <p>
          Ticket Price: ₹{ticketPrice.toFixed(2)}
        </p>
      </div>

      {/* Cinema screen */}
      <div className="screen-display">
        <div className="screen-line"></div>
        <p>SCREEN THIS WAY</p>
      </div>

      {/* Seat layout */}
      <div className="seat-grid">

        {seatRows.map((row) => (
          <div className="seat-row" key={row.rowName}>

            <div className="seat-section">
              {row.leftSeats.map((seat) => {
                const isBooked = bookedSeats.includes(seat);
                const isSelected = selectedSeats.includes(seat);

                return (
                  <button
                    key={seat}
                    type="button"
                    className={`seat ${
                      isBooked
                        ? "booked"
                        : isSelected
                        ? "selected"
                        : ""
                    }`}
                    disabled={isBooked || booking}
                    onClick={() => toggleSeat(seat)}
                    title={
                      isBooked
                        ? "Already booked"
                        : isSelected
                        ? "Selected"
                        : "Available"
                    }
                  >
                    {seat}
                  </button>
                );
              })}
            </div>

            {/* Centre aisle */}
            <div className="seat-aisle"></div>

            <div className="seat-section">
              {row.rightSeats.map((seat) => {
                const isBooked = bookedSeats.includes(seat);
                const isSelected = selectedSeats.includes(seat);

                return (
                  <button
                    key={seat}
                    type="button"
                    className={`seat ${
                      isBooked
                        ? "booked"
                        : isSelected
                        ? "selected"
                        : ""
                    }`}
                    disabled={isBooked || booking}
                    onClick={() => toggleSeat(seat)}
                    title={
                      isBooked
                        ? "Already booked"
                        : isSelected
                        ? "Selected"
                        : "Available"
                    }
                  >
                    {seat}
                  </button>
                );
              })}
            </div>

          </div>
        ))}

      </div>

      {/* Seat legend */}
      <div className="seat-legend">

        <span>
          <i className="legend-box"></i>
          Available
        </span>

        <span>
          <i className="legend-box selected-box"></i>
          Selected
        </span>

        <span>
          <i className="legend-box booked-box"></i>
          Booked
        </span>

      </div>

      {/* Booking summary */}
      <div className="booking-summary">

        <h2>Booking Summary</h2>

        <p>
          Selected Seats:{" "}
          {selectedSeats.length > 0
            ? selectedSeats.join(", ")
            : "None"}
        </p>

        <p>
          Number of Tickets: {selectedSeats.length}
        </p>

        <h3>
          Total Amount: ₹{totalAmount.toFixed(2)}
        </h3>

        {error && (
          <p className="error-text">{error}</p>
        )}

        <button
          className="primary-btn"
          onClick={handleBooking}
          disabled={
            booking || selectedSeats.length === 0
          }
        >
          {booking ? "Booking..." : "Book Tickets"}
        </button>

      </div>
    </div>
  );
}

export default SeatSelection;
