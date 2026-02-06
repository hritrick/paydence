"""
Paydence FastAPI Backend
Serves the XGBoost debt collection prediction model via REST API.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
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


# Pydantic models for payment plan generation
class PlanGenerationRequest(BaseModel):
    amount_due: int = Field(..., gt=0, description="Amount due in INR")
    risk_score: float = Field(..., ge=0, le=100, description="Risk score percentage (0-100)")
    income: int = Field(..., ge=0, description="Estimated annual income in INR")

    @field_validator('income')
    @classmethod
    def ensure_non_zero_income(cls, v):
        """Ensure income is never zero to prevent division errors."""
        if v == 0:
            return 100000  # Default fallback income
        return v

    class Config:
        json_schema_extra = {
            "example": {
                "amount_due": 350000,
                "risk_score": 7.7,
                "income": 800000
            }
        }


class PaymentPlan(BaseModel):
    title: str = Field(..., description="Plan title")
    terms: str = Field(..., description="Payment terms formatted in INR")
    script: str = Field(..., description="Pre-written empathetic script for agent")
    plan_type: str = Field(..., description="Type: settlement, installment, or deferral")


class PlanGenerationResponse(BaseModel):
    plans: list[PaymentPlan] = Field(..., description="List of 3 payment plan options")
    customer_context: dict = Field(..., description="Additional customer context")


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


def format_inr(amount: float) -> str:
    """Format amount as INR currency."""
    return f"₹{amount:,.0f}"


@app.post("/generate-plans", response_model=PlanGenerationResponse, tags=["Payment Plans"])
async def generate_payment_plans(request: PlanGenerationRequest):
    """
    Generate 3 feasible payment plan options for debt restructuring.
    
    Args:
        request: Customer data including amount_due, risk_score, income
        
    Returns:
        PlanGenerationResponse: 3 payment plans with calculated terms and scripts
    """
    try:
        amount_due = request.amount_due
        
        # PLAN A - SETTLEMENT (Aggressive/High Urgency)
        settlement_amount = int(amount_due * 0.60)  # Pay 60%, waive 40%
        waived_amount = amount_due - settlement_amount
        
        plan_a = PaymentPlan(
            title="One-Time Settlement",
            terms=f"Pay {format_inr(settlement_amount)} today, waive {format_inr(waived_amount)} (40% discount)",
            script=(
                f"I understand things are tight right now. Here's what I can do to help: "
                f"If you can clear {format_inr(settlement_amount)} today, I can get approval to waive "
                f"the remaining {format_inr(waived_amount)} completely. That's a 40% discount. "
                f"This is a one-time offer to help you close this account clean. Does that work for you?"
            ),
            plan_type="settlement"
        )
        
        # PLAN B - INSTALLMENTS (Balanced/Easy EMI)
        num_installments = 6
        monthly_emi = int(amount_due / num_installments)
        
        plan_b = PaymentPlan(
            title="Easy EMI Plan",
            terms=f"{format_inr(monthly_emi)}/month × {num_installments} months (Total: {format_inr(amount_due)})",
            script=(
                f"I know paying {format_inr(amount_due)} all at once is difficult. "
                f"What if we break this into smaller, manageable payments? "
                f"You'd pay just {format_inr(monthly_emi)} per month for {num_installments} months. "
                f"No extra charges, no interest—just the original amount split up. "
                f"Would that make it easier for you?"
            ),
            plan_type="installment"
        )
        
        # PLAN C - DEFERRAL (Lenient/Good Faith)
        good_faith_amount = max(2000, int(amount_due * 0.05))  # 5% or ₹2,000 minimum
        deferred_amount = amount_due - good_faith_amount
        
        plan_c = PaymentPlan(
            title="Good Faith Payment",
            terms=f"Pay {format_inr(good_faith_amount)} today, defer {format_inr(deferred_amount)} to next month",
            script=(
                f"I want to help you avoid any legal escalation. Here's what we can do: "
                f"If you can make a good faith payment of {format_inr(good_faith_amount)} today, "
                f"I'll defer the remaining {format_inr(deferred_amount)} to next month. "
                f"This shows your commitment, and it gives you breathing room. "
                f"Can you manage {format_inr(good_faith_amount)} right now?"
            ),
            plan_type="deferral"
        )
        
        # Customer context for reference
        # Safety check: ensure income is never zero for division
        safe_income = max(request.income, 1)
        customer_context = {
            "amount_due": amount_due,
            "risk_score": request.risk_score,
            "income": request.income,
            "debt_to_income_ratio": round((amount_due / safe_income) * 100, 2)
        }
        
        return PlanGenerationResponse(
            plans=[plan_a, plan_b, plan_c],
            customer_context=customer_context
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate payment plans: {str(e)}"
        )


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
