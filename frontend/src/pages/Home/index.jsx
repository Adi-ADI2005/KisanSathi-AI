import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./style.css";

function Home() {
  const [dateTime, setDateTime] = useState(new Date());
  const [weather, setWeather] = useState(null);
  const [hourly, setHourly] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

 useEffect(() => {
  const api = process.env.REACT_APP_API_URL;

  fetch(`${api}/weather`)
    .then((res) => res.json())
    .then((data) => {
      if (data.error) {
        setError(data.error);
      } else {
        setWeather(data.weather);
        setHourly(data.hourly || []);
      }
    })
    .catch(() => setError("Unable to fetch weather data"));
}, []);


  return (
    <div className="home-page d-flex flex-column min-vh-100">

      <nav className="navbar navbar-expand-lg navbar-dark bg-success shadow-sm">
        <div className="container-fluid px-4 d-flex justify-content-between align-items-center">

          {/* LOGO + TITLE */}
          <div className="d-flex align-items-center gap-2">
            <img
              src={require("../../assets/logo.png")}
              alt="Logo"
              className="nav-logo"
            />
            <h4 className="text-white mb-0">KisanSathi AI</h4>
          </div>

          {/* Date Time */}
          <div className="text-white small fw-bold">
            {dateTime.toLocaleDateString()} | {dateTime.toLocaleTimeString()}
          </div>
        </div>
      </nav>


      {/* MAIN CONTENT */}
      <div className="flex-grow-1">

        {/* Weather Section */}
        <div className="container my-5 p-4 weather-wrapper">
          {error && (
            <div className="alert alert-danger text-center mb-4">
              🔴 Error: {error}
            </div>
          )}

          {!weather ? (
            <div className="loader-container">
              <div className="loade">loading</div>
            </div>

          ) : (
            <div className="row g-4 justify-content-center weather-row">
              <div className="col-md-2">
                <div className="weather-card">
                  <i className="bi bi-thermometer-half weather-icon text-danger"></i>
                  <h6>Temperature</h6>
                  <p>{weather.temperature}°C</p>
                </div>
              </div>

              <div className="col-md-2">
                <div className="weather-card">
                  <i className="bi bi-droplet weather-icon text-info"></i>
                  <h6>Humidity</h6>
                  <p>{weather.humidity}%</p>
                </div>
              </div>

              <div className="col-md-2">
                <div className="weather-card">
                  <i className="bi bi-cloud-sun weather-icon text-warning"></i>
                  <h6>Condition</h6>
                  <p>{weather.condition}</p>
                </div>
              </div>

              <div className="col-md-2">
                <div className="weather-card">
                  <i className="bi bi-sunrise weather-icon text-primary"></i>
                  <h6>Sunrise</h6>
                  <p>{weather.sunrise}</p>
                </div>
              </div>

              <div className="col-md-2">
                <div className="weather-card">
                  <i className="bi bi-sunset weather-icon text-warning"></i>
                  <h6>Sunset</h6>
                  <p>{weather.sunset}</p>
                </div>
              </div>

              <div className="col-md-2">
                <div className="weather-card">
                  <i className="bi bi-water weather-icon text-primary"></i>
                  <h6>Sea Level</h6>
                  <p>{weather.seaLevel} hPa</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Hourly Forecast */}
        <div className="container mt-4">
          <h2>Hourly Forecast </h2>

          <div style={{ display: "flex", overflowX: "auto", gap: "15px" }}>
            {hourly.map((h, index) => (
              <div key={index} className="hourly-card">
                <p><strong>{h.datetime}</strong></p>
                <p>{h.temperature}°C</p>
                <p>Humidity: {h.humidity}%</p>
                <p>{h.description}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* FIXED Predict Button */}
      <div className="predict-fixed">
        <button
          className="btn btn-success btn-lg px-5 py-3 shadow-lg"
          onClick={() => navigate("/Preduction")}
        >
          🌱 Predict Best Crop
        </button>
      </div>

      {/* Footer */}
      <footer className="bg-success text-white text-center py-3">
        <p className="mb-0">
          © 2025 Crop Recommendation System | Smart Farming with AI 🌿
        </p>
      </footer>

    </div>
  );
}

export default Home;
