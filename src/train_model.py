import pandas as pd
import joblib
from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.preprocessing import LabelEncoder

# Remove future warnings
pd.set_option('future.no_silent_downcasting', True)

PROJECT_ROOT = Path(__file__).resolve().parents[1]
DATASET_PATH = PROJECT_ROOT / "Dataset" / "railway_delay.csv"
MODEL_PATH = PROJECT_ROOT / "models" / "delay_model.pkl"
ENCODER_PATH = PROJECT_ROOT / "models" / "encoders.pkl"

# Load dataset
df = pd.read_csv(DATASET_PATH)

# Remove rows where target is missing
df = df.dropna(subset=["DELAY_ARRIVAL"])

# Fill missing values
df = df.fillna(0)
df = df.infer_objects(copy=False)

# Features
features = [
    "YEAR",
    "MONTH",
    "DAY",
    "DAY_OF_WEEK",
    "TRAIN_OPERATOR",
    "TRAIN_NUMBER",
    "SOURCE_STATION",
    "DESTINATION_STATION",
    "DISTANCE_KM",
    "DELAY_DEPARTURE",
    "SYSTEM_DELAY",
    "SECURITY_DELAY",
    "TRAIN_OPERATOR_DELAY",
    "LATE_TRAIN_DELAY",
    "WEATHER_DELAY"
]

# Target
target = "DELAY_ARRIVAL"

# Keep required columns only
df = df[features + [target]]

# Encode categorical columns
label_encoders = {}

for col in df.select_dtypes(include="object").columns:
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col].astype(str))
    label_encoders[col] = le

# Split data
X = df[features]
y = df[target]

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

# Train model
model = RandomForestRegressor(
    n_estimators=100,
    random_state=42,
    n_jobs=-1
)

model.fit(X_train, y_train)

# Predict
predictions = model.predict(X_test)

# Metrics
mae = mean_absolute_error(y_test, predictions)
r2 = r2_score(y_test, predictions)

joblib.dump(model, MODEL_PATH)

print("Model training completed successfully!")
print("Model saved successfully!")
# Save model
joblib.dump(label_encoders, ENCODER_PATH)

print(f" Location: {MODEL_PATH}")
