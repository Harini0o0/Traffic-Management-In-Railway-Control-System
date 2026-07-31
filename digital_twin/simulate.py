import joblib
import pandas as pd
from pathlib import Path

# Load ML Model
MODEL_PATH = Path(__file__).resolve().parents[1] / "models" / "delay_model.pkl"
model = joblib.load(MODEL_PATH)

# Sample Train Data
sample = pd.DataFrame({
    "YEAR": [2015],
    "MONTH": [1],
    "DAY": [15],
    "DAY_OF_WEEK": [4],
    "TRAIN_OPERATOR": [1],
    "TRAIN_NUMBER": [12345],
    "SOURCE_STATION": [1],
    "DESTINATION_STATION": [2],
    "DISTANCE_KM": [350],
    "DELAY_DEPARTURE": [10],
    "SYSTEM_DELAY": [0],
    "SECURITY_DELAY": [0],
    "TRAIN_OPERATOR_DELAY": [5],
    "LATE_TRAIN_DELAY": [8],
    "WEATHER_DELAY": [2]
})

# Predict Delay
predicted_delay = model.predict(sample)[0]

print("\n===== DIGITAL TWIN SIMULATION =====")
print(f"Predicted Delay : {predicted_delay:.2f} minutes")

# Risk Analysis
if predicted_delay > 20:
    risk = "HIGH"
    affected_trains = 2
    recommendation = "Use Alternate Route"

elif predicted_delay > 10:
    risk = "MEDIUM"
    affected_trains = 1
    recommendation = "Monitor Traffic"

else:
    risk = "LOW"
    affected_trains = 0
    recommendation = "Normal Operations"

print(f"Risk Level      : {risk}")
print(f"Affected Trains : {affected_trains}")
print(f"Recommendation  : {recommendation}")
print("===================================\n")
