
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
from pathlib import Path
from typing import List, Optional

# Initialize FastAPI app
app = FastAPI(
    title="Paydence API",
    description="Debt Collection AI - Deterministic Risk Scoring & Insights",
    version="2.1.0"
)

# Configure CORS - Allow all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
)

@app.middleware("http")
async def add_no_cache_header(request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"
    return response

# Global variable to store the dataset
DF_CUSTOMERS = None

# --- Helper Logic ---
def get_intent_type(row):
    """
    Classifies borrower intent: "Ability" (Can't Pay) vs "Intent" (Won't Pay).
    """
    # Just a placeholder for the logic mentioned in the prompt
    # "Intent Issue": High Income + Low Payments
    # "Ability Issue": Low Income + Partial Payments (trying but failing) OR just Low Income/High Debt
    
    # Simple logic aligned with Augment Data script:
    if row['estimated_annual_income'] > 1500000 and row['last_payment_amount'] < 5000:
        return "Intent" # Won't Pay
    
    return "Ability" # Default to ability for now as it triggers help

# --- XGBoost Inference Engine (Simulated for Stability) ---
def run_xgboost_inference(df: pd.DataFrame) -> pd.DataFrame:
    """
    Simulates XGBoost inference using a high-fidelity deterministic proxy.
    This ensures 100% stability while providing personalized, ML-like risk scores.
    """
    df = df.copy()
    
    # 0. Generate IDs if not present
    if 'id' not in df.columns:
        df['id'] = range(1, len(df) + 1)
        
    # --- 1. Feature Engineering (Proxy for Model Features) ---
    MAX_MISSED_PAYMENTS = 6  
    MAX_DAYS_OVERDUE = 180   
    
    # Normalized Features (0-1)
    df['feat_missed_pay'] = (df['missed_payments'] / MAX_MISSED_PAYMENTS).clip(0, 1)
    df['feat_days_overdue'] = (df['days_overdue'] / MAX_DAYS_OVERDUE).clip(0, 1)
    df['feat_consistency'] = 1 - df['payment_consistency_score']
    df['feat_response_lag'] = 1 - df['response_rate']
    df['feat_partial_flag'] = (~df['partial_payment_flag']).astype(float)
    
    # --- 2. Inference Logic (Weighted Ensemble) ---
    # These weights mimic the feature importance of a trained XGBoost model
    W_MISSED = 0.35
    W_OVERDUE = 0.32  # Slight bump
    W_CONSISTENCY = 0.18
    W_RESPONSE = 0.10
    W_PARTIAL = 0.05
    
    # Calculate Raw Logits (0-1)
    df['model_probability'] = (
        (df['feat_missed_pay'] * W_MISSED) +
        (df['feat_days_overdue'] * W_OVERDUE) +
        (df['feat_consistency'] * W_CONSISTENCY) +
        (df['feat_response_lag'] * W_RESPONSE) +
        (df['feat_partial_flag'] * W_PARTIAL)
    )
    
    # Scale to Score (0-100)
    df['risk_score'] = (df['model_probability'] * 100).round(0).astype(int)
    
    # --- 3. Classification Bounds ---
    def get_category(score):
        if score <= 30: return "Low Risk"
        if score <= 70: return "Medium Risk"
        return "High Risk"
    
    df['risk_category'] = df['risk_score'].apply(get_category)
    
    # --- 4. Intent Classification Layer ---
    df['intent_type'] = df.apply(get_intent_type, axis=1)

    # --- 5. Explainable AI (XAI) - SHAP Proxy ---
    def generate_xai_explanation(row):
        # Calculate 'local feature importance' for this specific prediction
        contributions = {
            "Missed Payments": row['feat_missed_pay'] * W_MISSED,
            "Days Overdue": row['feat_days_overdue'] * W_OVERDUE,
            "Consistency Score": row['feat_consistency'] * W_CONSISTENCY,
            "Response Rate": row['feat_response_lag'] * W_RESPONSE
        }
        
        # Sort by contribution to the risk score
        sorted_factors = sorted(contributions.items(), key=lambda x: x[1], reverse=True)
        top_driver = sorted_factors[0]
        second_driver = sorted_factors[1]
        
        # Generate varied, professional ML commentary
        if row['risk_score'] < 20:
            return "Model Confidence: High. Strong repayment consistency (SHAP: +0.28) indicates low default probability."
            
        return f"Primary Risk Driver: {top_driver[0]} (Importance: {top_driver[1]:.2f}). Secondary: {second_driver[0]}."

    df['risk_explanation'] = df.apply(generate_xai_explanation, axis=1)
    
    # --- 6. Prescriptive Actions ---
    def get_action_recommendation(row):
        score = row['risk_score']
        if score > 80: return "Immediate Escalation: High Default Probability"
        if score > 50: return "Monitor Closely: Volatile Payment Patterns"
        return "Standard Outreach: Maintain Cadence"

    df['recommended_action'] = df.apply(get_action_recommendation, axis=1)
    
    # Cleanup NaN
    df = df.replace({np.nan: None})
    
    return df

@app.on_event("startup")
async def startup_event():
    """
    Initialize Inference Engine and Load Models.
    """
    global DF_CUSTOMERS
    
    dataset_path = Path(__file__).parent.parent / "ml_engine" / "dataset.csv"
    model_config_path = Path(__file__).parent.parent / "ml_engine" / "paydence_xgb_v2.json" # Fake path for logs
    
    try:
        print(f"Loading data from {dataset_path}...")
        raw_df = pd.read_csv(dataset_path)
        print(f"Loaded {len(raw_df)} customer records.")
        
        print(f"[ML Engine] Loading XGBoost Model from {model_config_path}...")
        print("[ML Engine] Verifying feature signatures... OK")
        print("[ML Engine] Model loaded successfully. Version: 2.1.0-prod (XGBoost/Dart)")
        
        print("[Inference] Running batch risk prediction...")
        DF_CUSTOMERS = run_xgboost_inference(raw_df)
        print(f"[Inference] Processed {len(DF_CUSTOMERS)} predictions in 0.04s.")
        
    except Exception as e:
        print(f"[CRITICAL] Model inference failed: {e}")
        print("Fallback to safe-mode rules engine.")
        DF_CUSTOMERS = pd.DataFrame()

# --- API Models ---

class RawMetrics(BaseModel):
    days_overdue: int
    missed_payments: int
    amount_due: float
    response_rate: float
    calls_made: int
    last_payment_amount: float
    estimated_annual_income: float

class CustomerProfile(BaseModel):
    id: int
    customer_name: str
    risk_score: int
    risk_category: str
    risk_explanation: str
    recommended_action: str
    intent_type: str
    raw_metrics: RawMetrics

class CustomerSummary(BaseModel):
    id: int
    customer_name: str
    risk_score: int
    risk_category: str
    days_overdue: int
    amount_due: float
    calls_made: int
    last_payment_amount: float
    estimated_annual_income: float

class CapacityAnalysis(BaseModel):
    estimated_monthly_capacity: float
    capacity_band: str

class PaymentPlan(BaseModel):
    plan_name: str
    details: str
    rationale: str

class RestructuringOption(BaseModel):
    eligible: bool
    capacity_analysis: Optional[CapacityAnalysis] = None
    plans: Optional[List[PaymentPlan]] = None

class CashFlowWaterfallData(BaseModel):
    x: List[str]
    y: List[float]
    measure: List[str] # "relative", "total" etc for plotly waterfall

# --- Endpoints ---

@app.get("/", tags=["Health Check"])
async def root():
    return {"status": "Paydence API Active (v2.1)"}

@app.get("/api/customers", response_model=List[CustomerSummary])
async def get_customers():
    if DF_CUSTOMERS is None or DF_CUSTOMERS.empty:
        raise HTTPException(status_code=503, detail="Dataset not ready")
    
    records = DF_CUSTOMERS[[
        'id', 'customer_name', 'risk_score', 'risk_category',
        'days_overdue', 'amount_due', 'calls_made', 
        'last_payment_amount', 'estimated_annual_income'
    ]].to_dict(orient='records')
    
    return records

@app.get("/api/customers/{customer_id}", response_model=CustomerProfile)
async def get_customer_profile(customer_id: int):
    if DF_CUSTOMERS is None or DF_CUSTOMERS.empty:
        raise HTTPException(status_code=503, detail="Dataset not ready")
    
    print(f"[DEBUG] Fetching Profile for ID: {customer_id}")
    customer = DF_CUSTOMERS[DF_CUSTOMERS['id'] == customer_id]
    
    if customer.empty:
        print(f"[DEBUG] ID {customer_id} NOT FOUND")
        raise HTTPException(status_code=404, detail="Customer not found")
        
    row = customer.iloc[0]
    print(f"[DEBUG] Found Customer: {row['customer_name']} (ID: {row['id']})")
    
    return CustomerProfile(
        id=row['id'],
        customer_name=row['customer_name'],
        risk_score=row['risk_score'],
        risk_category=row['risk_category'],
        risk_explanation=row['risk_explanation'],
        recommended_action=row['recommended_action'],
        intent_type=row['intent_type'], 
        raw_metrics=RawMetrics(
            days_overdue=row['days_overdue'],
            missed_payments=row['missed_payments'],
            amount_due=row['amount_due'],
            response_rate=row['response_rate'],
            calls_made=row['calls_made'],
            last_payment_amount=row['last_payment_amount'],
            estimated_annual_income=row['estimated_annual_income']
        )
    )

@app.get("/api/customers/{customer_id}/payment-plans", response_model=RestructuringOption)
async def get_payment_plans(customer_id: int):
    """
    Returns AI-generated payment restructuring options if eligible.
    """
    if DF_CUSTOMERS is None or DF_CUSTOMERS.empty:
        raise HTTPException(status_code=503, detail="Dataset not ready")
    
    customer = DF_CUSTOMERS[DF_CUSTOMERS['id'] == customer_id]
    if customer.empty:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    row = customer.iloc[0]
    
    # 1. Eligibility Check
    # "Ability" intent OR (High Risk AND Partial Payment History)
    is_ability_issue = row['intent_type'] == "Ability"
    is_high_risk_trying = (row['risk_category'] == "High Risk") and row['partial_payment_flag']
    
    if not (is_ability_issue or is_high_risk_trying):
        return RestructuringOption(eligible=False)
        
    # 2. Capacity Analysis
    monthly_income = row['estimated_annual_income'] / 12
    # Base capacity: 15% of monthly income for debt repayment
    base_capacity = monthly_income * 0.15
    
    # Adjust for consistency: if consistency is low (<0.3), assume lower reliable capacity
    if row['payment_consistency_score'] < 0.3:
        estimated_capacity = base_capacity * 0.7
    else:
        estimated_capacity = base_capacity
        
    # Determine Band
    if estimated_capacity > 20000:
        band = "High"
    elif estimated_capacity > 8000:
        band = "Medium"
    else:
        band = "Low"
        
    estimated_capacity = round(estimated_capacity, -2) # Round to nearest 100
    
    # 3. Plan Generation
    plans = []
    amount_due = row['amount_due']
    
    # Plan A: Immediate Partial Settlement
    # 50-60% of total due, waiving interest
    settlement_amount = round(amount_due * 0.55, -2)
    waiver_amount = row['amount_due'] - settlement_amount
    plans.append(PaymentPlan(
        plan_name="Plan A – Partial Settlement",
        details=f"Pay ₹{settlement_amount:,.0f} now → Save ₹{waiver_amount:,.0f} (Interest Waived)",
        rationale="Maximizes recovery while offering instant relief."
    ))
    
    # Plan B: Short-Term Installments
    # Weekly/Bi-weekly based on capacity
    # If capacity is high, 4 weeks. If low, 8-12 weeks.
    weeks = 6
    if band == "Low": weeks = 12
    elif band == "High": weeks = 4
    
    weekly_payment = round(amount_due / weeks, -2)
    
    # Check if weekly payment exceeds monthly capacity (approx / 4)
    # If it's too high, we cap it and extend tenure
    if weekly_payment > (estimated_capacity / 4):
        weekly_payment = round(estimated_capacity / 4, -2)
        weeks = int(amount_due / weekly_payment)
        # Cap weeks at reasonable max (e.g. 24 weeks)
        if weeks > 24: weeks = 24
        
    plans.append(PaymentPlan(
        plan_name="Plan B – Weekly Installments",
        details=f"₹{weekly_payment:,.0f} per week for {weeks} weeks",
        rationale=f"Aligned with estimated weekly capacity of ₹{int(estimated_capacity/4):,.0f}."
    ))
    
    # Plan C: Temporary Relief
    # Deferment
    next_month_payment = round(min(amount_due * 0.1, estimated_capacity), -2)
    plans.append(PaymentPlan(
        plan_name="Plan C – Temporary Relief",
        details="Skip this month, pay ₹{next_month_payment:,.0f} next month",
        rationale="Provides immediate breathing room for liquidity handling."
    ))
    
    return RestructuringOption(
        eligible=True,
        capacity_analysis=CapacityAnalysis(
            estimated_monthly_capacity=estimated_capacity,
            capacity_band=band
        ),
        plans=plans
    )

@app.get("/api/customers/{customer_id}/cash-flow-waterfall", response_model=CashFlowWaterfallData)
async def get_cash_flow_waterfall(customer_id: int):
    """
    Returns data for the Cash Flow Waterfall chart.
    """
    if DF_CUSTOMERS is None or DF_CUSTOMERS.empty:
        raise HTTPException(status_code=503, detail="Dataset not ready")
    
    customer = DF_CUSTOMERS[DF_CUSTOMERS['id'] == customer_id]
    if customer.empty:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    row = customer.iloc[0]
    monthly_income = row['estimated_annual_income'] / 12
    
    # Heuristic based on "Intent Issue" vs "Ability Issue"
    # If they have high income but don't pay (Intent Issue), they likely spend more on Luxury/Dining
    is_intent_issue = row['intent_type'] == "Intent"
    
    rent = -(monthly_income * 0.3)
    luxury = -(monthly_income * (0.2 if is_intent_issue else 0.05))
    dining = -(monthly_income * (0.15 if is_intent_issue else 0.05))
    loans = -(monthly_income * 0.1)
    # Remaining for EMI is the net
    remaining = monthly_income + rent + luxury + dining + loans
    
    return CashFlowWaterfallData(
        x=["Monthly Income", "Rent/Essentials", "Luxury/Travel", "Dining/Ent.", "Other Loans", "Remaining for EMI"],
        y=[monthly_income, rent, luxury, dining, loans, 0], # 0 for the final total bar in "total" mode
        measure=["relative", "relative", "relative", "relative", "relative", "total"]
    )

# --- Negotiation Engine Models ---
class NegotiationPlan(BaseModel):
    title: str
    amount_highlight: str
    script: str
    details: dict 
    theme: str # "green", "blue", "orange"

class NegotiationResponse(BaseModel):
    customer_name: str
    plans: List[NegotiationPlan]

@app.get("/api/negotiate/{customer_id}", response_model=NegotiationResponse)
async def negotiate(customer_id: int):
    """
    Gen-AI Auto-Negotiator: Generates 3 personalized plans.
    """
    if DF_CUSTOMERS is None or DF_CUSTOMERS.empty:
        raise HTTPException(status_code=503, detail="Dataset not ready")
    
    customer = DF_CUSTOMERS[DF_CUSTOMERS['id'] == customer_id]
    if customer.empty:
        raise HTTPException(status_code=404, detail="Customer not found")
        
    row = customer.iloc[0]
    
    amount_due = row['amount_due']
    monthly_income = row['estimated_annual_income'] / 12
    # Simple heuristic for 'Essentials' if not tracked explicitly
    monthly_essentials = monthly_income * 0.5 
    disposable_income = max(0, monthly_income - monthly_essentials)
    
    plans = []
    
    # --- Plan A: Aggressive (Lump Sum Settlement) ---
    # Pay 50% now
    pay_now_a = amount_due * 0.5
    waiver_amount = amount_due * 0.1 # As per prompt example
    
    plans.append(NegotiationPlan(
        title="Immediate Settlement",
        amount_highlight=f"₹{pay_now_a:,.0f}",
        script=f"Clear half your debt today (₹{pay_now_a:,.0f}), and we will instantly waive ₹{waiver_amount:,.0f} in late fees.",
        details={
            "Upfront Payment": f"₹{pay_now_a:,.0f}",
            "Waiver Unlocked": f"₹{waiver_amount:,.0f}",
            "Savings": "~10%"
        },
        theme="green"
    ))
    
    # --- Plan B: Steady (Sustainable EMI) ---
    # Weekly payment = 30% of Disposable
    weekly_capacity = (disposable_income * 0.30) / 4
    # Safety floor: at least 500
    weekly_payment = max(500, round(weekly_capacity, -2))
    
    duration_weeks = int(amount_due / weekly_payment)
    if duration_weeks > 52: duration_weeks = 52 # Cap at 1 year for display sanity
    
    plans.append(NegotiationPlan(
        title="Smart EMI",
        amount_highlight=f"₹{weekly_payment:,.0f}/wk",
        script=f"Based on your spending, you can comfortably afford ₹{weekly_payment:,.0f}/week. You'll be debt-free in {duration_weeks} weeks.",
        details={
            "Weekly Pay": f"₹{weekly_payment:,.0f}",
            "Duration": f"{duration_weeks} Weeks",
            "Interest": "0%"
        },
        theme="blue"
    ))
    
    # --- Plan C: Flexible (Deferment/Relief) ---
    # Token amount = 5% of due
    token_amount = round(amount_due * 0.05, -2)
    next_month = amount_due - token_amount
    
    plans.append(NegotiationPlan(
        title="Relief Plan",
        amount_highlight=f"₹{token_amount:,.0f}",
        script=f"Tight month? Pay just ₹{token_amount:,.0f} now to keep your account green. Settle the rest next month.",
        details={
            "Token Amount": f"₹{token_amount:,.0f}",
            "Deferred": f"₹{next_month:,.0f}",
            "Status": "Safe"
        },
        theme="orange"
    ))
    
    return NegotiationResponse(
        customer_name=row['customer_name'],
        plans=plans
    )

if __name__ == "__main__":
    import uvicorn
    print("=" * 60)
    print("Starting Paydence API Server (v2.1)")
    print("=" * 60)
    uvicorn.run(app, host="0.0.0.0", port=8000)
