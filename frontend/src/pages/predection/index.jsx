import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./style.css";

function Prediction() {
  const navigate = useNavigate();
  const api = process.env.REACT_APP_API_URL;


  // Form data
  const [formData, setFormData] = useState({
    Nitrogen: "",
    Phosphorus: "",
    Potassium: "",
    Temperature: "",
    Humidity: "",
    pH: "",
    Rainfall: "",
  });

  // Weather state
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch weather on component mount
  useEffect(() => {
    fetch(`${api}/weather`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setWeather(data.weather);
          // Prefill Temperature and Humidity
          setFormData((prev) => ({
            ...prev,
            Temperature: data.weather.temperature || "",
            Humidity: data.weather.humidity || "",
          }));
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Unable to fetch weather data");
        setLoading(false);
      });
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Navigate back
  const handleBack = () => {
    navigate("/");
  };

  // Submit form to backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {

      const response = await fetch(`${api}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Nitrogen: Number(formData.Nitrogen),
          Phosphorus: Number(formData.Phosphorus),
          Potassium: Number(formData.Potassium),
          Temperature: Number(formData.Temperature),
          Humidity: Number(formData.Humidity),
          pH: Number(formData.pH),
          Rainfall: Number(formData.Rainfall),
        }),
      });

      const result = await response.json();
      console.log("🔥 Backend Response:", result);

      if (result.top_3_crops) {
        navigate("/Result", { state: { crop: result.top_3_crops } });
      } else {
        alert("No prediction received from backend.");
      }
    } catch (error) {
      console.error("❌ Backend Error:", error);
      alert("⚠️ Error connecting to backend: " + error.message);
    }
  };

  return (
    <div className="prediction-container">
      {loading ? (
        <h2>Loading ...</h2>
      ) : error ? (
        <h2 style={{ color: "red" }}>{error}</h2>
      ) : (
        <form className="prediction-form" onSubmit={handleSubmit}>
          <h1>🌱 Crop Recommendation System 🌱</h1>

          <div className="form-row">
            <div className="form-group">
              <label>Nitrogen</label>
              <input
                type="number"
                name="Nitrogen"
                value={formData.Nitrogen}
                onChange={handleChange}
                placeholder="Enter Nitrogen"
                required
              />
            </div>

            <div className="form-group">
              <label>Phosphorus</label>
              <input
                type="number"
                name="Phosphorus"
                value={formData.Phosphorus}
                onChange={handleChange}
                placeholder="Enter Phosphorus"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Potassium</label>
              <input
                type="number"
                name="Potassium"
                value={formData.Potassium}
                onChange={handleChange}
                placeholder="Enter Potassium"
                required
              />
            </div>

            <div className="form-group">
              <label>Temperature (°C)</label>
              <input
                type="number"
                name="Temperature"
                value={formData.Temperature}
                onChange={handleChange}
                placeholder="Enter Temperature"
                required
              />
              <small>Current: {weather?.temperature ?? "N/A"}°C</small>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Humidity (%)</label>
              <input
                type="number"
                name="Humidity"
                value={formData.Humidity}
                onChange={handleChange}
                placeholder="Enter Humidity"
                required
              />
              <small>Current: {weather?.humidity ?? "N/A"}%</small>
            </div>

            <div className="form-group">
              <label>pH</label>
              <input
                type="number"
                name="pH"
                value={formData.pH}
                onChange={handleChange}
                placeholder="Enter pH value"
                required
              />
            </div>
          </div>

          <div className="form-row single">
            <div className="form-group">
              <label>Rainfall (mm)</label>
              <input
                type="number"
                name="Rainfall"
                value={formData.Rainfall}
                onChange={handleChange}
                placeholder="Enter Rainfall"
                required
              />
            </div>
          </div>

          <div className="form-buttons">
            <button type="button" className="home-btn" onClick={handleBack}>
              Back
            </button>

            <button type="submit" className="submit-btn">
              Submit
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default Prediction;
