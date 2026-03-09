import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
import joblib

# load dataset
data = pd.read_csv("task_data.csv")

# convert priority to numbers
priority_map = {
    "low": 1,
    "medium": 2,
    "high": 3
}

data["priority"] = data["priority"].map(priority_map)

# features and target
X = data[["priority", "complexity", "developer_experience"]]
y = data["actual_days"]

# split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# train model
model = RandomForestRegressor(n_estimators=100)

model.fit(X_train, y_train)

# save model
joblib.dump(model, "task_duration_model.pkl")

print("Model trained and saved!")