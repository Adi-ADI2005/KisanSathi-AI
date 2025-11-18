from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import requests
from datetime import datetime
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()
API_KEY = os.getenv("OPENWEATHER_KEY", "206457ab3cf06fd22c7c03a5e0648f79")
AGMARKNET_URL = "https://api.data.gov.in/resource/<RESOURCE_ID>?api-key=<579b464db66ec23bdd000001751496b63a7242886255730701a3d8d4>&format=json"  

KELVIN = 273.15

# Initialize Flask
app = Flask(__name__)
CORS(app)

# Load dataset
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, 'data.csv')
data = pd.read_csv(DATA_PATH)

# Features and target
X = data[['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']]
y = data['label']

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Scaling
scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

# Model training
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)
accuracy = accuracy_score(y_test, model.predict(X_test))
print(f" Model trained successfully | Accuracy: {accuracy * 100:.2f}%")

# ------------------ Helper Functions ------------------

def format_time(utc_timestamp, offset):
    return datetime.utcfromtimestamp(utc_timestamp + offset).strftime("%I:%M %p")

def fetch_market_price(crop_name, state="Odisha"):
    """
    Fetch crop market price from Agmarknet / data.gov.in API
    """
    try:
        params = {
            "filters[Commodity]": crop_name,
            "filters[State]": state,
            "limit": 1
        }
        resp = requests.get(AGMARKNET_URL, params=params)
        resp.raise_for_status()
        records = resp.json().get("records", [])
        if not records:
            return "Price data unavailable"
        return records[0].get("Modal Price", "Price data unavailable")
    except Exception as e:
        print("Agmarknet fetch error:", e)
        return "---"

# ------------------ Routes ------------------

@app.route('/')
def home():
    return jsonify({"message": "Flask backend running successfully!"})

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data_input = request.get_json()
        N = float(data_input.get('Nitrogen'))
        P = float(data_input.get('Phosphorus'))
        K = float(data_input.get('Potassium'))
        temperature = float(data_input.get('Temperature'))
        humidity = float(data_input.get('Humidity'))
        ph = float(data_input.get('pH'))
        rainfall = float(data_input.get('Rainfall'))

        input_data = scaler.transform([[N, P, K, temperature, humidity, ph, rainfall]])
        probabilities = model.predict_proba(input_data)[0]
        classes = model.classes_

        crop_probs = list(zip(classes, probabilities))
        top3 = sorted(crop_probs, key=lambda x: x[1], reverse=True)[:3]

        # Fetch market price for each crop
        result = []
        for crop, prob in top3:
            price = fetch_market_price(crop)
            result.append({
                "crop": crop,
                "probability": float(prob),
                "market_price": price
            })

        return jsonify({"top_3_crops": result})
    except Exception as e:
        print("Prediction error:", e)
        return jsonify({"error": str(e)}), 500

@app.route("/weather", methods=["GET"])
def weather():
    cityname = "gunupur"
    try:
        weather_resp = requests.get(
            f"https://api.openweathermap.org/data/2.5/weather?q={cityname}&appid={API_KEY}"
        ).json()

        if "main" not in weather_resp:
            return jsonify({
                "weather": None,
                "hourly": [],
                "date": datetime.now().strftime("%d-%m-%Y"),
                "error": weather_resp.get("message", "Weather data not found")
            })

        timezone = weather_resp.get("timezone", 0)
        weather_data = {
            "temperature": int(weather_resp["main"]["temp"] - KELVIN),
            "humidity": weather_resp["main"]["humidity"],
            "condition": weather_resp["weather"][0]["description"].capitalize(),
            "sunrise": format_time(weather_resp["sys"]["sunrise"], timezone),
            "sunset": format_time(weather_resp["sys"]["sunset"], timezone),
            "seaLevel": weather_resp["main"]["pressure"]
        }

        forecast_resp = requests.get(
            f"https://api.openweathermap.org/data/2.5/forecast?q={cityname}&appid={API_KEY}"
        ).json()

        hourly = []
        if "list" in forecast_resp:
            for f in forecast_resp["list"][:8]:
                hourly.append({
                    "datetime": format_time(f["dt"], timezone),
                    "temperature": int(f["main"]["temp"] - KELVIN),
                    "humidity": f["main"]["humidity"],
                    "description": f["weather"][0]["description"].capitalize()
                })

        return jsonify({
            "weather": weather_data,
            "hourly": hourly,
            "date": datetime.now().strftime("%d-%m-%Y"),
            "error": None
        })
    except Exception as e:
        return jsonify({
            "weather": None,
            "hourly": [],
            "date": datetime.now().strftime("%d-%m-%Y"),
            "error": str(e)
        })

# ------------------ Run ------------------
if __name__ == '__main__':
    app.run(host="0.0.0.0", port=5000, debug=True)
