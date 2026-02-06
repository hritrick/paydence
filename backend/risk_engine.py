"""
Paydence Risk Scoring Engine
Calculates risk scores with explainable factors and actionable recommendations.
"""

from typing import Dict, List
from pydantic import BaseModel


class RiskAssessment(BaseModel):
    """Risk assessment result with score, category, factors, and recommended action."""
    risk_score: int  # 0-100
    risk_category: str  # "Low Risk", "Medium Risk", "High Risk"
    risk_factors: List[str]  # Explainable factors
    recommended_action: str  # Action guidance


def calculate_risk(customer: Dict) -> RiskAssessment:
    """
    Calculate risk score and generate explainable insights.
    
    Scoring Logic (Weighted):
    - Base Score: 0
    - +10 points for every missed payment
    - +0.5 points for every day overdue
    - +20 points if response rate is "Low"
    - Maximum cap: 100 points
    
    Risk Categories:
    - 0-39: Low Risk (Green) → Automated SMS/Email
    - 40-69: Medium Risk (Yellow) → Scheduled Call
    - 70-100: High Risk (Red) → Priority Call & Escalation
    
    Args:
        customer: Dict containing:
            - missed_payments: int (default: 0)
            - days_overdue: int
            - response_rate: str ("High", "Medium", "Low", default: "Medium")
            
    Returns:
        RiskAssessment with score, category, factors, and action
    """
    # Initialize base score
    base_score = 0
    
    # Extract customer data with defaults
    missed_payments = customer.get('missed_payments', 0)
    days_overdue = customer.get('days_overdue', 0)
    response_rate = customer.get('response_rate', 'Medium')
    
    # Calculate weighted score
    score = base_score
    score += missed_payments * 10  # +10 per missed payment
    score += days_overdue * 0.5    # +0.5 per day overdue
    
    if response_rate == "Low":
        score += 20  # +20 for low response rate
    
    # Cap at 100
    score = min(int(score), 100)
    
    # Determine risk category
    if score >= 70:
        category = "High Risk"
        action = "Priority Call & Escalation"
    elif score >= 40:
        category = "Medium Risk"
        action = "Scheduled Call"
    else:
        category = "Low Risk"
        action = "Automated SMS/Email"
    
    # Generate explainable risk factors
    risk_factors = []
    
    if days_overdue > 90:
        risk_factors.append(f"Account is {days_overdue} days overdue (critical)")
    elif days_overdue > 30:
        risk_factors.append(f"Account is {days_overdue} days overdue")
    elif days_overdue > 0:
        risk_factors.append(f"Payment is {days_overdue} days late")
    
    if missed_payments >= 3:
        risk_factors.append(f"Multiple missed payments detected ({missed_payments})")
    elif missed_payments >= 1:
        risk_factors.append(f"Missed {missed_payments} payment(s)")
    
    if response_rate == "Low":
        risk_factors.append("Low response rate to collection attempts")
    elif response_rate == "High":
        risk_factors.append("Good response rate to collection attempts")
    
    # Add debt-to-income ratio if available
    if 'amount_due' in customer and 'income' in customer:
        amount_due = customer['amount_due']
        income = customer['income']
        if income > 0:
            debt_ratio = (amount_due / income) * 100
            if debt_ratio > 50:
                risk_factors.append(f"High debt-to-income ratio ({debt_ratio:.1f}%)")
            elif debt_ratio < 10:
                risk_factors.append(f"Low debt-to-income ratio ({debt_ratio:.1f}%)")
    
    # If no specific factors, add default
    if not risk_factors:
        risk_factors.append("Account is current with no major risk indicators")
    
    return RiskAssessment(
        risk_score=score,
        risk_category=category,
        risk_factors=risk_factors,
        recommended_action=action
    )
