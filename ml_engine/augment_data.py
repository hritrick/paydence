import pandas as pd
import numpy as np
import random

# --- CONFIGURATION ---
NUM_SAMPLES = 1000
random.seed(42)
np.random.seed(42)

# --- INDIAN CONTEXT DATA ---
NAMES = [
    "Aarav", "Vihaan", "Aditya", "Sai", "Arjun", "Reyansh", "Muhammad", "Rohan", "Krishna", "Ishaan",
    "Diya", "Saanvi", "Ananya", "Aadhya", "Pari", "Fatima", "Myra", "Saira", "Zara", "Naira",
    "Sharma", "Verma", "Patel", "Singh", "Kumar", "Das", "Gupta", "Reddy", "Nair", "Iyer"
]

CITIES = {
    "Tier 1": ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai"],
    "Tier 2": ["Pune", "Ahmedabad", "Jaipur", "Lucknow", "Indore"],
    "Tier 3": ["Nashik", "Nagpur", "Vadodara", "Bhopal", "Patna"]
}

# Transaction signatures (Simulating Bank Statement Data for NLP)
LUXURY_MERCHANTS = ["UPI/MAKEMYTRIP", "POS/STARBUCKS", "UPI/ZOMATO_GOLD", "POS/PVR_LUXE", "UPI/AMAZON_PAY", "POS/APPLE_ISTORE"]
ESSENTIAL_MERCHANTS = ["UPI/DMART_GROCERY", "POS/APOLLO_PHARMACY", "UPI/BSES_POWER_BILL", "UPI/LIC_PREMIUM", "POS/MOTHER_DAIRY"]

def generate_enhanced_dataset():
    print(f"🚀 Generating {NUM_SAMPLES} synthetic financial profiles...")
    data = []

    for i in range(NUM_SAMPLES):
        # 1. Identity & Location
        first_name = random.choice(NAMES[:20])
        last_name = random.choice(NAMES[20:])
        full_name = f"{first_name} {last_name}"
        city_tier = random.choice(["Tier 1", "Tier 2", "Tier 3"])
        city = random.choice(CITIES[city_tier])
        
        # 2. Income Logic (Tier 1 earns more on average)
        base_income = np.random.normal(1200000, 400000) if city_tier == "Tier 1" else np.random.normal(600000, 200000)
        annual_income = max(300000, round(base_income, -3))
        monthly_income = annual_income / 12

        # 3. ASSIGN RISK ARCHETYPE (The "Secret Sauce")
        # We force specific patterns so the XGBoost model learns "Intent vs Ability"
        # 60% Good Payers, 25% Distressed (Ability Issue), 15% Willful (Intent Issue)
        archetype = np.random.choice(["Good_Payer", "Distressed", "Willful_Defaulter"], p=[0.60, 0.25, 0.15])

        if archetype == "Good_Payer":
            # High Ability, High Intent
            days_overdue = 0
            missed_payments = 0
            cibil_score = random.randint(750, 850)
            luxury_spend_pct = 0.15
            essential_spend_pct = 0.40
            savings_pct = 0.25 # Healthy Savings
            calls_made = 0
            response_rate = 1.0
            
        elif archetype == "Distressed":
            # Low Ability (High essentials/medical), High Intent (Tries to respond)
            days_overdue = random.randint(30, 90)
            missed_payments = random.randint(1, 3)
            cibil_score = random.randint(600, 700)
            luxury_spend_pct = 0.05 # Cuts luxury
            essential_spend_pct = 0.85 # High burden (Rent/Medical)
            savings_pct = -0.10 # Burning savings
            calls_made = random.randint(5, 15)
            response_rate = 0.8 # Tries to answer calls
            
        else: # "Willful_Defaulter"
            # High Ability (Has money), Low Intent (Spends on Luxury, Ghosts calls)
            days_overdue = random.randint(90, 180)
            missed_payments = random.randint(4, 12)
            cibil_score = random.randint(500, 650)
            luxury_spend_pct = 0.60 # HUGE Red Flag: Spending on Travel/Dining while defaulting
            essential_spend_pct = 0.20
            savings_pct = 0.10 # Still has money
            calls_made = random.randint(20, 50)
            response_rate = 0.05 # Ghosts agents

        # 4. Calculate Financials based on Archetype
        monthly_luxury = monthly_income * luxury_spend_pct * random.uniform(0.9, 1.1)
        monthly_essential = monthly_income * essential_spend_pct * random.uniform(0.9, 1.1)
        
        # Savings Balance (Critical for Radar Chart)
        savings_balance = max(0, (monthly_income * savings_pct * 12) + random.uniform(10000, 200000))
        
        # Loan Details
        loan_amount = random.randint(100000, 5000000)
        # Amount due logic
        amount_due = loan_amount * 0.05 if days_overdue == 0 else loan_amount * 0.15
        
        # Last Payment (Distressed people pay small amounts, Willful pay 0)
        if archetype == "Good_Payer":
            last_payment = amount_due
        elif archetype == "Distressed":
            last_payment = random.randint(1000, 5000) # Token payment
        else:
            last_payment = 0 # No payment

        # 5. Generate NLP Text (Top Merchant)
        if luxury_spend_pct > 0.4:
            top_merchant = random.choice(LUXURY_MERCHANTS)
        else:
            top_merchant = random.choice(ESSENTIAL_MERCHANTS)

        # 6. Scores for UI
        # Ability Score: How much money is left after essentials?
        ability_score = min(100, max(0, int(((monthly_income - monthly_essential) / (amount_due + 1)) * 100)))
        
        # Intent Score: Based on consistency and response
        intent_score = int(response_rate * 100)

        # 7. Model Target (Is Defaulter?)
        is_defaulter = 1 if archetype != "Good_Payer" else 0

        data.append({
            "id": i + 1,
            "customer_name": full_name,
            "city": city,
            "tier": city_tier,
            "estimated_annual_income": int(annual_income),
            "monthly_income": int(monthly_income),
            "monthly_luxury_spend": int(monthly_luxury),  # NEEDED FOR WATERFALL CHART
            "monthly_essential_spend": int(monthly_essential), # NEEDED FOR WATERFALL CHART
            "savings_balance": int(savings_balance), # NEEDED FOR RADAR CHART
            "cibil_score": cibil_score,
            "total_loan_amount": loan_amount,
            "amount_due": int(amount_due),
            "days_overdue": days_overdue,
            "missed_payments": missed_payments,
            "last_payment_amount": last_payment,
            "calls_made": calls_made,
            "response_rate": round(response_rate, 2),
            "partial_payment_flag": last_payment > 0 and last_payment < amount_due,
            "payment_consistency_score": 1.0 if missed_payments == 0 else round(1.0/(missed_payments+1), 2),
            "top_spending_category": "Luxury/Travel" if luxury_spend_pct > 0.4 else "Essentials/Rent",
            "top_merchant_desc": top_merchant,
            "archetype": archetype, # Label for reference
            "ability_to_pay_score": ability_score, # For UI
            "intent_to_pay_score": intent_score, # For UI
            "Default_Risk_Label": is_defaulter # Target for XGBoost
        })

    # Save to CSV
    df = pd.DataFrame(data)
    df.to_csv("dataset.csv", index=False)
    print(f"✅ Success! 'dataset.csv' overwritten with {NUM_SAMPLES} new 'Intent vs Ability' profiles.")
    print("   Data now includes: Monthly Luxury Spend, Essential Spend, Savings, and Archetypes.")

if __name__ == "__main__":
    generate_enhanced_dataset()