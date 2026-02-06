"""
Payment Plan Generator Engine

Generates 3 structured payment plans for debt restructuring:
- Plan A: Aggressive one-time settlement
- Plan B: Balanced EMI structure
- Plan C: Lenient good faith deferral
"""

def format_inr(amount: float) -> str:
    """Format amount in Indian Rupee notation"""
    return f"₹{amount:,.0f}"


def generate_recovery_plans(amount_due: float, risk_score: float) -> list[dict]:
    """
    Generate 3 payment restructuring plans
    
    Args:
        amount_due: Total outstanding amount
        risk_score: Customer risk score (0-100)
    
    Returns:
        List of 3 plan dictionaries with title, payments, and scripts
    """
    
    # Plan A: Aggressive - One-Time Settlement (60% payment, 40% waiver)
    plan_a_payment = amount_due * 0.60
    plan_a_waiver = amount_due * 0.40
    
    plan_a = {
        "title": "One-Time Settlement",
        "upfront_payment": plan_a_payment,
        "monthly_payment": None,
        "waiver_amount": plan_a_waiver,
        "script": f"I have great news! We can close this account today with a one-time payment of {format_inr(plan_a_payment)}. "
                  f"This means we'll waive {format_inr(plan_a_waiver)} from your total dues. "
                  f"This is a limited-time offer that gives you immediate closure and significant savings. "
                  f"Can you arrange {format_inr(plan_a_payment)} today to settle this completely?"
    }
    
    # Plan B: Balanced - Easy EMIs (6 equal monthly installments)
    plan_b_monthly = amount_due / 6
    
    plan_b = {
        "title": "Easy EMI Plan",
        "upfront_payment": plan_b_monthly,
        "monthly_payment": plan_b_monthly,
        "waiver_amount": None,
        "script": f"I understand managing a large payment can be challenging. "
                  f"We can restructure this into 6 easy monthly installments of {format_inr(plan_b_monthly)} each. "
                  f"You'll start with {format_inr(plan_b_monthly)} today, and then the same amount each month for the next 5 months. "
                  f"This way, you can clear your dues steadily without financial strain. Does this work for your budget?"
    }
    
    # Plan C: Lenient - Good Faith Deferral (5% token or ₹2000, whichever is higher)
    plan_c_token = max(amount_due * 0.05, 2000)
    plan_c_deferred = amount_due - plan_c_token
    
    plan_c = {
        "title": "Good Faith Deferral",
        "upfront_payment": plan_c_token,
        "monthly_payment": None,
        "waiver_amount": None,
        "script": f"I completely understand you're going through a difficult time right now. "
                  f"To show good faith and keep your account active, we can accept a token payment of {format_inr(plan_c_token)} today. "
                  f"This will defer the remaining {format_inr(plan_c_deferred)} to next month, giving you breathing room to arrange funds. "
                  f"This demonstrates your commitment to resolving this, and we'll work with you on the balance next month. "
                  f"Can you manage {format_inr(plan_c_token)} today?"
    }
    
    return [plan_a, plan_b, plan_c]
