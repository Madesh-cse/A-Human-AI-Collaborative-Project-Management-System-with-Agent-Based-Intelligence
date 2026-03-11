from fastapi import FastAPI
from pydantic import BaseModel, Field
import joblib

app = FastAPI(title="Task Duration Prediction API")

# Load trained ML model
model = joblib.load("task_duration_model.pkl")

# Priority encoding (must match training dataset)
priority_map = {
    "low": 1,
    "medium": 2,
    "high": 3
}

# Request body schema
class TaskInput(BaseModel):
    priority: str
    complexity: int = Field(..., ge=1, le=10)  # limit between 1-10
    developer_experience: int = Field(default=5, ge=0, le=20)


@app.get("/")
def health():
    return {
        "status": "AI prediction service running"
    }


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

    # Predict using ML model
    predicted_days = model.predict(features)[0]

    predicted_days = round(float(predicted_days))

    return {
        "prediction": {
            "predicted_days": predicted_days
        },
        "model_input": {
            "priority": task.priority,
            "priority_encoded": priority_value,
            "complexity": task.complexity,
            "developer_experience": task.developer_experience
        }
    }
# python -m uvicorn predict_ai:app --reload --port 8000