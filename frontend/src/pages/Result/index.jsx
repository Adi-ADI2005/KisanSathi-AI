import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./style.css";

export default function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showResult, setShowResult] = useState(false);
  const [recommendations, setRecommendations] = useState([]);

  const crops = location.state?.crop; // expecting an array of crops or a single value

  useEffect(() => {
    if (!crops || crops.length === 0) {
      setRecommendations([
        { crop: "⚠️ No input data found. Please go back and enter values." },
      ]);
      setShowResult(true);
      return;
    }

    // Simulate short loading animation
    const timer = setTimeout(() => {
      if (typeof crops === "string") {
        setRecommendations([{ crop: crops }]);
      } else if (Array.isArray(crops)) {
        setRecommendations(crops);
      }
      setShowResult(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, [crops]);

  return (
    <div className="result-body">
      {!showResult ? (
        <div className="loading-section">
          {/* Loader at the top */}
          <div className="loader large-loader" id="loader">
            <span>Predicting...</span>
          </div>

          {/* Hand animation below loader */}
          <div className="🤚 large-hand" id="🤚">
            <div className="👉"></div>
            <div className="👉"></div>
            <div className="👉"></div>
            <div className="👉"></div>
            <div className="🌴"></div>
            <div className="👍"></div>
          </div>
        </div>
      ) : (
        <div className="result" id="result">
          <h1>🌾 Recommended Crops</h1>

          <table className="crop-table">
            <thead>
              <tr>
                <th>Sl No</th>
                <th>Crop</th>
                <th>Probability</th>
                <th>Market Price (per/kg)</th>
              </tr>
            </thead>
            <tbody>
              {recommendations.map((item, index) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>🌱 {item.crop}</td>
                  <td>
                    {item.probability
                      ? `${(item.probability * 100).toFixed(2)}%`
                      : "-"}
                  </td>
                  <td>
                    {item.market_price
                      ? `₹${item.market_price}`
                      : "₹--"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="button">
            <button onClick={() => navigate("/Preduction")}>OK</button>
          </div>
        </div>
      )}
    </div>
  );
}
