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
from typing import List, Optional
from risk_engine import calculate_risk, RiskAssessment
from roi_engine import ROIEngine
from analytics import AnalyticsEngine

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


# Customer data models
class CustomerBase(BaseModel):
    id: int
    name: str
    amount_due: float
    days_overdue: int
    missed_payments: int = 0
    response_rate: str = "Medium"  # "High", "Medium", "Low"
    income: int = 800000
    last_payment_amount: int = 0  # For intent classification
    calls_made: int = 0  # For intent classification


class CustomerWithRisk(CustomerBase):
    risk_score: int
    risk_category: str
    risk_factors: List[str]
    recommended_action: str
    sub_segment: Optional[str] = None
    sub_segment_reasoning: List[str] = []


# Fallback customers for maximum resilience
FALLBACK_CUSTOMERS = [
    {"id": 1, "name": "Rahul Sharma (Fallback)", "amount_due": 50000, "days_overdue": 120, "missed_payments": 5, "response_rate": "Low", "income": 800000, "last_payment_amount": 0, "calls_made": 15},
    {"id": 2, "name": "Priya Patel (Fallback)", "amount_due": 108000, "days_overdue": 45, "missed_payments": 2, "response_rate": "Medium", "income": 600000, "last_payment_amount": 25000, "calls_made": 5},
    {"id": 3, "name": "Amit Verma (Fallback)", "amount_due": 45000, "days_overdue": 15, "missed_payments": 0, "response_rate": "High", "income": 900000, "last_payment_amount": 10000, "calls_made": 2},
]


def generate_synthetic_data():
    """
    Generate synthetic customer data for production resilience.
    Creates 50 Indian customer records with realistic debt collection scenarios.
    """
    print("Generating synthetic Indian customer data...")
    
    # Set seed for reproducibility
    np.random.seed(42)
    
    # Indian names pool
    first_names = [
        "Rahul", "Priya", "Amit", "Sneha", "Vikas", "Anjali", "Rajesh", "Kavita",
        "Vikram", "Pooja", "Sanjay", "Deepika", "Arjun", "Neha", "Rohan", "Meera",
        "Karan", "Isha", "Aditya", "Shreya", "Manish", "Riya", "Nikhil", "Divya",
        "Suresh", "Lakshmi", "Vivek", "Tanvi", "Ashok", "Ananya", "Varun", "Simran"
    ]
    
    last_names = [
        "Sharma", "Patel", "Verma", "Iyer", "Khan", "Singh", "Kumar", "Das",
        "Reddy", "Nair", "Gupta", "Menon", "Rao", "Joshi", "Malhotra", "Agarwal"
    ]
    
    n_customers = 50
    customer_names = [
        f"{np.random.choice(first_names)} {np.random.choice(last_names)}"
        for _ in range(n_customers)
    ]
    
    # Generate realistic Indian market data
    data = pd.DataFrame({
        'customer_name': customer_names,
        'days_overdue': np.random.randint(0, 181, size=n_customers),
        'amount_due': np.random.randint(9000, 4500001, size=n_customers),
        'calls_made': np.random.randint(0, 25, size=n_customers),
        'last_payment_amount': np.random.randint(500, 50001, size=n_customers),
        'estimated_annual_income': np.random.randint(300000, 2500001, size=n_customers),
        'will_pay': np.random.randint(0, 2, size=n_customers)  # Binary outcome
    })
    
    # Save to dataset.csv in backend directory
    output_path = Path(__file__).parent / "dataset.csv"
    data.to_csv(output_path, index=False)
    
    print(f"✓ Generated {n_customers} Indian customer records")
    print(f"✓ Saved to {output_path}")
    return True


@app.on_event("startup")
async def startup_event():
    """
    Application startup: Load model and ensure dataset exists.
    """
    global model
    
    # Load the trained XGBoost model
    model_path = Path(__file__).parent.parent / "ml_engine" / "paydence_model.pkl"
    
    try:
        model = joblib.load(model_path)
        print(f"✓ Model loaded successfully from {model_path}")
    except Exception as e:
        print(f"✗ Error loading model: {e}")
        raise RuntimeError(f"Failed to load model: {e}")
    
    # Check for dataset.csv and generate if missing
    dataset_path = Path(__file__).parent / "dataset.csv"
    if not dataset_path.exists():
        print("⚠️ Dataset missing. Generating synthetic data...")
        generate_synthetic_data()
    else:
        print(f"✓ Dataset found at {dataset_path}")


@app.get("/", tags=["Health Check"])
async def root():
    """
    Health check endpoint to verify API is running.
    
    Returns:
        dict: API status message
    """
    return {"status": "Paydence API Active"}


@app.get("/customers", response_model=List[CustomerWithRisk], tags=["Customers"])
async def get_customers():
    """
    Get all customers with enriched risk assessment data.
    
    Returns:
        List[CustomerWithRisk]: Customers with calculated risk scores, categories, factors, and actions
    """
    try:
        # Mock customer data (will be replaced with database queries in production)
        mock_customers = [
            {"id": 1, "name": "Rahul Sharma", "amount_due": 350000, "days_overdue": 120, "missed_payments": 5, "response_rate": "Low", "income": 800000, "last_payment_amount": 0, "calls_made": 15},
            {"id": 2, "name": "Priya Patel", "amount_due": 108000, "days_overdue": 45, "missed_payments": 2, "response_rate": "Medium", "income": 600000, "last_payment_amount": 25000, "calls_made": 5},
            {"id": 3, "name": "Amit Verma", "amount_due": 45000, "days_overdue": 15, "missed_payments": 0, "response_rate": "High", "income": 900000, "last_payment_amount": 10000, "calls_made": 2},
            {"id": 4, "name": "Sneha Iyer", "amount_due": 378000, "days_overdue": 95, "missed_payments": 4, "response_rate": "Low", "income": 750000, "last_payment_amount": 50000, "calls_made": 8},
            {"id": 5, "name": "Priyank Patel", "amount_due": 765000, "days_overdue": 180, "missed_payments": 6, "response_rate": "Low", "income": 1200000, "last_payment_amount": 0, "calls_made": 12},
            {"id": 6, "name": "Anjali Nair", "amount_due": 225000, "days_overdue": 60, "missed_payments": 2, "response_rate": "Medium", "income": 850000, "last_payment_amount": 30000, "calls_made": 4},
            {"id": 7, "name": "Rajesh Kumar", "amount_due": 89000, "days_overdue": 25, "missed_payments": 1, "response_rate": "High", "income": 1000000, "last_payment_amount": 20000, "calls_made": 3},
            {"id": 8, "name": "Kavita Singh", "amount_due": 450000, "days_overdue": 110, "missed_payments": 5, "response_rate": "Low", "income": 700000, "last_payment_amount": 0, "calls_made": 18},
            {"id": 9, "name": "Vikram Reddy", "amount_due": 156000, "days_overdue": 50, "missed_payments": 2, "response_rate": "Medium", "income": 650000, "last_payment_amount": 15000, "calls_made": 6},
            {"id": 10, "name": "Pooja Desai", "amount_due": 67000, "days_overdue": 20, "missed_payments": 0, "response_rate": "High", "income": 950000, "last_payment_amount": 10000, "calls_made": 1},
            {"id": 11, "name": "Sanjay Gupta", "amount_due": 520000, "days_overdue": 135, "missed_payments": 5, "response_rate": "Low", "income": 800000, "last_payment_amount": 0, "calls_made": 20},
            {"id": 12, "name": "Deepika Malhotra", "amount_due": 198000, "days_overdue": 55, "missed_payments": 2, "response_rate": "Medium", "income": 720000, "last_payment_amount": 20000, "calls_made": 7},
            {"id": 13, "name": "Arjun Chopra", "amount_due": 73000, "days_overdue": 18, "missed_payments": 0, "response_rate": "High", "income": 1100000, "last_payment_amount": 15000, "calls_made": 2},
            {"id": 14, "name": "Neha Banerjee", "amount_due": 412000, "days_overdue": 100, "missed_payments": 4, "response_rate": "Low", "income": 680000, "last_payment_amount": 0, "calls_made": 14},
            {"id": 15, "name": "Rohan Agarwal", "amount_due": 285000, "days_overdue": 70, "missed_payments": 3, "response_rate": "Medium", "income": 770000, "last_payment_amount": 40000, "calls_made": 5},
        ]
        
        # Enrich each customer with risk assessment
        enriched_customers = []
        for customer_data in mock_customers:
            # Calculate risk assessment
            risk_assessment = calculate_risk(customer_data)
            
            # Create enriched customer object
            enriched_customer = CustomerWithRisk(
                **customer_data,
                risk_score=risk_assessment.risk_score,
                risk_category=risk_assessment.risk_category,
                risk_factors=risk_assessment.risk_factors,
                recommended_action=risk_assessment.recommended_action,
                sub_segment=risk_assessment.sub_segment,
                sub_segment_reasoning=risk_assessment.sub_segment_reasoning
            )
            enriched_customers.append(enriched_customer)
        
        return enriched_customers
        
    except Exception as e:
        # Log error and use fallback customers
        print(f"⚠️ Error in /customers endpoint: {e}")
        print("Using fallback customers for resilience")
        
        # Use fallback customers with minimal risk assessment
        fallback_enriched = []
        for customer_data in FALLBACK_CUSTOMERS:
            try:
                risk_assessment = calculate_risk(customer_data)
                fallback_enriched.append(CustomerWithRisk(
                    **customer_data,
                    risk_score=risk_assessment.risk_score,
                    risk_category=risk_assessment.risk_category,
                    risk_factors=risk_assessment.risk_factors,
                    recommended_action=risk_assessment.recommended_action,
                    sub_segment=risk_assessment.sub_segment,
                    sub_segment_reasoning=risk_assessment.sub_segment_reasoning
                ))
            except Exception as inner_e:
                print(f"⚠️ Error enriching fallback customer: {inner_e}")
                # Absolute fallback with minimal data
                fallback_enriched.append(CustomerWithRisk(
                    **customer_data,
                    risk_score=75,
                    risk_category="High Risk",
                    risk_factors=["Fallback data - please check logs"],
                    recommended_action="Contact immediately",
                    sub_segment="UNKNOWN",
                    sub_segment_reasoning=["Using fallback data due to system error"]
                ))
        
        return fallback_enriched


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


@app.get("/analytics/roi", tags=["Analytics"])
async def get_roi_analytics():
    """
    Get Paydence ROI impact analysis vs Traditional Collections.
    Calculates cost savings, efficiency boost, and manpower reduction.
    """
    try:
        # Get all customers to analyze aggregate impact
        customers_list = await get_customers()
        
        # Convert Pydantic models to dict for ROI engine if needed
        # (Assuming get_customers returns list of CustomerWithRisk models)
        customers_dict = [c.dict() for c in customers_list]
        
        # Initialize ROI Engine
        roi_engine = ROIEngine(customers_dict)
        
        # Calculate impact
        impact_analysis = roi_engine.calculate_impact()
        
        return impact_analysis
        
    except Exception as e:
        print(f"⚠️ Error calculating ROI: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to calculate ROI analysis: {str(e)}"
        )


@app.get("/analytics/dashboard", tags=["Analytics"])
async def get_dashboard_analytics():
    """
    Get aggregated analytics for the Manager's Dashboard.
    Includes Risk Distribution, Strategic Quadrants, and Trends.
    """
    try:
        # Get all customers
        customers_list = await get_customers()
        customers_dict = [c.dict() for c in customers_list]
        
        # Initialize Analytics Engine
        analytics_engine = AnalyticsEngine(customers_dict)
        
        return analytics_engine.generate_dashboard_data()
        
    except Exception as e:
        print(f"⚠️ Error generating analytics: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate dashboard analytics: {str(e)}"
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
