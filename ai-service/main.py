from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from predict import predict

app = FastAPI(title="UrbanFix AI Service")

class ComplaintRequest(BaseModel):
    text: str

@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "urbanfix-ai"
    }

@app.post("/predict")
def predict_complaint(request: ComplaintRequest):
    try:
        result = predict(request.text)
        return {
            "status": "success",
            "complaint": request.text,
            **result
        }
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
