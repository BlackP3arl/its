from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app.routes import upload, extraction, matching, comparison, review

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Quotation Comparison API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(upload.router)
app.include_router(extraction.router)
app.include_router(matching.router)
app.include_router(comparison.router)
app.include_router(review.router)

@app.get("/")
def read_root():
    return {"message": "Quotation Comparison API", "version": "1.0.0"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
