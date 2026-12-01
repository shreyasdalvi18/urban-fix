
from fastapi import FastAPI

app = FastAPI(title="UrbanFix AI Service")


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "urbanfix-ai"
    }
