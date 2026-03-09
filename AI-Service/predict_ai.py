from fastapi import FastAPI
from pydantic import BaseModel
import joblib

app = FastAPI(title="Task Duration Prediction API")

# Load trained model
model = joblib.load("task_duration_model.pkl")

# Priority encoding (must match training)
priority_map = {
    "low": 1,
    "medium": 2,
    "high": 3
}

# Request body
class TaskInput(BaseModel):
    priority: str
    complexity: int
    developer_experience: int


@app.get("/")
def health():
    return {"status": "AI prediction service running"}


@app.post("/predict")
def predict(task: TaskInput):

    # Convert priority to numeric
    priority_value = priority_map.get(task.priority.lower(), 2)

    # Model features
    features = [[
        priority_value,
        task.complexity,
        task.developer_experience
    ]]

    # Predict
    predicted_days = model.predict(features)[0]

    return {
        "predicted_days": round(float(predicted_days))
    }