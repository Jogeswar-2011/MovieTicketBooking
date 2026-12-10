
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";
import "./UserPages.css";

function TheatreList() {
  const navigate = useNavigate();
  const location = useLocation();

  const city = location.state?.city || "Vijayawada";

  const [theatres, setTheatres] = useState([]);
  const [screens, setScreens] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getArray = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    return [];
  };

  useEffect(() => {
    const fetchTheatreData = async () => {
      try {
        setLoading(true);
        setError("");

        const [theatreResponse, screenResponse, showtimeResponse] =
          await Promise.all([
            api.get("movies/theatres/"),
            api.get("movies/screens/"),
            api.get("movies/showtimes/"),
          ]);

        setTheatres(getArray(theatreResponse.data));
        setScreens(getArray(screenResponse.data));
        setShowtimes(getArray(showtimeResponse.data));
      } catch (err) {
        console.error("Error fetching theatre data:", err);
        setError("Unable to load theatres. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchTheatreData();
  }, []);

  const getId = (value) => {
    if (value && typeof value === "object") {
      return value.id;
    }

    return value;
  };

  const getTheatreScreens = (theatreId) => {
    return screens.filter(
      (screen) =>
        String(getId(screen.theatre)) === String(theatreId)
    );
  };

  const getTheatreShowtimes = (theatreId) => {
    const theatreScreens = getTheatreScreens(theatreId);

    const screenIds = theatreScreens.map((screen) => String(screen.id));

    return showtimes
      .filter((show) => {
        const showScreenId = String(getId(show.screen));

        return (
          screenIds.includes(showScreenId) &&
          new Date(show.start_time) > new Date()
        );
      })
      .sort(
        (a, b) =>
          new Date(a.start_time) - new Date(b.start_time)
      );
  };

  const filteredTheatres = theatres.filter(
    (theatre) =>
      theatre.city?.toLowerCase() === city.toLowerCase()
  );

  if (loading) {
    return (
      <div className="user-page">
        <h2>Loading theatres...</h2>
      </div>
    );
  }

  return (
    <div className="user-page">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="theatre-header">
        <h1>Available Theatres</h1>
        <p>Showing theatres in {city}</p>
      </div>

      {error && <p className="error-text">{error}</p>}

      {!error && filteredTheatres.length === 0 && (
        <div className="no-movies">
          <h2>No theatres available</h2>
          <p>No theatres found in {city}.</p>
        </div>
      )}

      <div className="theatre-list">
        {filteredTheatres.map((theatre) => {
          const theatreScreens = getTheatreScreens(theatre.id);
          const theatreShowtimes = getTheatreShowtimes(theatre.id);

          return (
            <div className="theatre-card" key={theatre.id}>
              <div className="theatre-info">
                <h2>{theatre.name}</h2>
                <p>{theatre.address}</p>
                <p>{theatre.city}</p>
              </div>

              {theatreShowtimes.length === 0 ? (
                <p className="no-movies">
                  No upcoming shows available at this theatre.
                </p>
              ) : (
                <div className="showtime-list">
                  {theatreShowtimes.map((show) => {
                    const screenId = getId(show.screen);

                    const currentScreen = theatreScreens.find(
                      (screen) =>
                        String(screen.id) === String(screenId)
                    );

                    const movieName =
                      typeof show.movie === "object"
                        ? show.movie?.title
                        : "Movie";

                    return (
                      <button
                        className="showtime-btn"
                        key={show.id}
                        onClick={() =>
                          navigate(`/seats/${show.id}`, {
                            state: {
                              city,
                              theatreId: theatre.id,
                            },
                          })
                        }
                      >
                        <span>
                          {movieName}
                        </span>

                        <span>
                          {currentScreen?.name || "Screen"}
                        </span>

                        <span>
                          {new Date(show.start_time).toLocaleString(
                            "en-IN",
                            {
                              dateStyle: "medium",
                              timeStyle: "short",
                            }
                          )}
                        </span>

                        <span>
                          ₹{show.ticket_price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TheatreList;
