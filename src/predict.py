import joblib
import pandas as pd
from pathlib import Path

# Load model
MODEL_PATH = Path(__file__).resolve().parents[1] / "models" / "delay_model.pkl"
model = joblib.load(MODEL_PATH)

# Sample input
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

prediction = model.predict(sample)

print(f"\nPredicted Arrival Delay: {prediction[0]:.2f} minutes")
