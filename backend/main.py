"""
Paydence FastAPI Backend
Serves the XGBoost debt collection prediction model via REST API.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import pandas as pd
import numpy as np
from pathlib import Path

# Initialize FastAPI app
app = FastAPI(
    title="Paydence API",
    description="Debt Collection AI - Payment Likelihood Prediction",
    version="1.0.0"
)

# Configure CORS - Allow all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
)

# Global variable to store the loaded model
model = None


# Pydantic model for request validation
class PredictionRequest(BaseModel):
    days_overdue: int = Field(..., ge=0, le=365, description="Days the payment is overdue (0-365)")
    amount_due: float = Field(..., gt=0, description="Amount due in INR")
    calls_made: int = Field(..., ge=0, description="Number of collection calls made")
    last_payment_amount: float = Field(..., ge=0, description="Last payment amount in INR")
    estimated_annual_income: float = Field(..., gt=0, description="Estimated annual income in INR")

    class Config:
        json_schema_extra = {
            "example": {
                "days_overdue": 120,
                "amount_due": 350000,
                "calls_made": 15,
                "last_payment_amount": 50000,
                "estimated_annual_income": 800000
            }
        }


# Pydantic model for response
class PredictionResponse(BaseModel):
    risk_score: float = Field(..., description="Probability of payment (0-1)")
    segment: str = Field(..., description="Risk segment: High Risk, Medium Risk, or Low Risk")

    class Config:
        json_schema_extra = {
            "example": {
                "risk_score": 0.25,
                "segment": "High Risk"
            }
        }


@app.on_event("startup")
async def load_model():
    """
    Load the trained XGBoost model on application startup.
    """
    global model
    
    # Path to the trained model
    model_path = Path(__file__).parent.parent / "ml_engine" / "paydence_model.pkl"
    
    try:
        model = joblib.load(model_path)
        print(f"✓ Model loaded successfully from {model_path}")
    except Exception as e:
        print(f"✗ Error loading model: {e}")
        raise RuntimeError(f"Failed to load model: {e}")


@app.get("/", tags=["Health Check"])
async def root():
    """
    Health check endpoint to verify API is running.
    
    Returns:
        dict: API status message
    """
    return {"status": "Paydence API Active"}


@app.post("/predict", response_model=PredictionResponse, tags=["Predictions"])
async def predict_payment(request: PredictionRequest):
    """
    Predict payment likelihood for a customer.
    
    Args:
        request: Customer data including days_overdue, amount_due, calls_made, last_payment_amount
        
    Returns:
        PredictionResponse: Risk score and segment classification
        
    Raises:
        HTTPException: If model is not loaded or prediction fails
    """
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Please check server logs."
        )
    
    try:
        # Prepare input data as DataFrame
        input_data = pd.DataFrame({
            'days_overdue': [request.days_overdue],
            'amount_due': [request.amount_due],
            'calls_made': [request.calls_made],
            'last_payment_amount': [request.last_payment_amount],
            'estimated_annual_income': [request.estimated_annual_income]
        })
        
        # Get prediction probability
        # predict_proba returns [prob_class_0, prob_class_1]
        # We want probability of class 1 (will pay)
        probability = model.predict_proba(input_data)[0][1]
        
        # Convert to float for JSON serialization
        risk_score = float(probability)
        
        # Determine risk segment based on probability
        if risk_score < 0.3:
            segment = "High Risk"
        elif risk_score > 0.7:
            segment = "Low Risk"
        else:
            segment = "Medium Risk"
        
        return PredictionResponse(
            risk_score=round(risk_score, 4),
            segment=segment
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(e)}"
        )


@app.get("/health", tags=["Health Check"])
async def health_check():
    """
    Detailed health check including model status.
    
    Returns:
        dict: Detailed health status
    """
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "api_version": "1.0.0"
    }


if __name__ == "__main__":
    import uvicorn
    
    print("=" * 60)
    print("Starting Paydence API Server")
    print("=" * 60)
    
    # Run the server
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info"
    )
