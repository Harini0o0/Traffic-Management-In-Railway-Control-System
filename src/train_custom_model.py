import pandas as pd
import numpy as np
import joblib
import os
import re
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_squared_error, r2_score

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, "..", "Dataset", "custom_train_delays.csv")
MODEL_OUTPUT = os.path.join(BASE_DIR, "..", "models", "custom_delay_model.pkl")
ENCODER_OUTPUT = os.path.join(BASE_DIR, "..", "models", "custom_encoders.pkl")

def parse_delay_minutes(val):
    if pd.isna(val):
        return 0.0
    val_str = str(val).strip()
    # Check HH:MM:SS format
    match = re.search(r'(\d+):(\d+):(\d+)', val_str)
    if match:
        h, m, s = int(match.group(1)), int(match.group(2)), int(match.group(3))
        return float(h * 60 + m + s / 60.0)
    # Check simple float / int
    try:
        return float(val_str)
    except:
        return 0.0

def train():
    print(f"[INFO] Reading dataset from {DATASET_PATH}...")
    df = pd.read_csv(DATASET_PATH)
    
    # Strip column names
    df.columns = [c.strip() for c in df.columns]
    print(f"[INFO] Columns found: {list(df.columns)}")

    # Clean & Parse Delay Target
    df['Delay_Min_Clean'] = df['Dealy_min'].apply(parse_delay_minutes)
    
    # Extract Year from Date
    def parse_year(dt_str):
        try:
            return pd.to_datetime(dt_str, dayfirst=True).year
        except:
            return 2020

    df['Year'] = df['Date'].apply(parse_year)
    df['Distance'] = pd.to_numeric(df['Distance(Km)'], errors='coerce').fillna(500)
    df['Train_no'] = pd.to_numeric(df['Train_no'], errors='coerce').fillna(12000)

    # Encode categorical features
    encoders = {}
    for col in ['Train_name', 'Source', 'Destitnation', 'Season', 'Run_frequency']:
        le = LabelEncoder()
        df[col] = df[col].astype(str).str.strip()
        df[f'{col}_encoded'] = le.fit_transform(df[col])
        encoders[col] = le

    feature_cols = [
        'Train_no', 'Distance', 'Year',
        'Source_encoded', 'Destitnation_encoded',
        'Season_encoded', 'Run_frequency_encoded'
    ]

    X = df[feature_cols]
    y = df['Delay_Min_Clean']

    print(f"[INFO] Training RandomForest Regressor on {len(df)} historical delay samples...")
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X, y)

    predictions = model.predict(X)
    r2 = r2_score(y, predictions)
    rmse = np.sqrt(mean_squared_error(y, predictions))

    print(f"[SUCCESS] Model Training Completed! R² Score: {r2:.4f}, RMSE: {rmse:.2f} min")

    # Save model and encoders
    joblib.dump(model, MODEL_OUTPUT)
    joblib.dump(encoders, ENCODER_OUTPUT)
    print(f"[SAVED] Saved model to {MODEL_OUTPUT}")
    print(f"[SAVED] Saved encoders to {ENCODER_OUTPUT}")

if __name__ == "__main__":
    train()
