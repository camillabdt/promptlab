from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import analyze, compare, challenges, progress

app = FastAPI(title="PromptLab API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analyze.router, prefix="/api")
app.include_router(compare.router, prefix="/api")
app.include_router(challenges.router, prefix="/api")
app.include_router(progress.router, prefix="/api")

@app.get("/")
def root():
    return {"status": "PromptLab API running"}
