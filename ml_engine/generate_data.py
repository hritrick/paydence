"""
Paydence Data Generation Script - Indian Market Edition
Generates synthetic customer data for debt collection AI model training.
Targets Indian fintech market with INR currency and Indian names.
"""

import numpy as np
import pandas as pd

# Set random seed for reproducibility
np.random.seed(42)

# Number of synthetic customers
n_customers = 1000

print("Generating synthetic Indian customer data...")

# Indian names pool
indian_first_names = [
    "Rahul", "Priya", "Amit", "Sneha", "Vikas", "Anjali", "Rajesh", "Kavita",
    "Vikram", "Pooja", "Sanjay", "Deepika", "Arjun", "Neha", "Rohan", "Meera",
    "Karan", "Isha", "Aditya", "Shreya", "Manish", "Riya", "Nikhil", "Divya",
    "Suresh", "Lakshmi", "Vivek", "Tanvi", "Ashok", "Ananya", "Varun", "Simran",
    "Ravi", "Nisha", "Akash", "Priyanka", "Manoj", "Preeti", "Gaurav", "Swati",
    "Sunil", "Geeta", "Harsh", "Kritika", "Naveen", "Aditi", "Sachin", "Megha",
    "Yash", "Shweta", "Abhishek", "Aarti", "Krishna", "Pallavi", "Vishal", "Sunita"
]

indian_last_names = [
    "Sharma", "Patel", "Verma", "Iyer", "Khan", "Singh", "Kumar", "Das",
    "Reddy", "Nair", "Gupta", "Menon", "Rao", "Joshi", "Malhotra", "Agarwal",
    "Banerjee", "Chauhan", "Desai", "Kulkarni", "Mishra", "Pandey", "Chopra",
    "Sinha", "Bhat", "Mehta", "Kapoor", "Saxena", "Pillai", "Ghosh", "Thakur"
]

# Generate Indian names
customer_names = [
    f"{np.random.choice(indian_first_names)} {np.random.choice(indian_last_names)}"
    for _ in range(n_customers)
]

# Generate features with Indian market values (all in INR, as integers)
# Amount due: ₹9,000 - ₹45,00,000 (approx $100 - $50,000 at ₹90/$1)
amount_due = np.random.randint(9000, 4500001, size=n_customers)

# Days overdue: 0-180 days
days_overdue = np.random.randint(0, 181, size=n_customers)

# Calls made: 0-24 calls
calls_made = np.random.randint(0, 25, size=n_customers)

# Last payment amount: ₹500 - ₹50,000 (realistic portion of total)
last_payment_amount = np.random.randint(500, 50001, size=n_customers)

# New feature: Estimated annual income: ₹3,00,000 - ₹25,00,000
estimated_annual_income = np.random.randint(300000, 2500001, size=n_customers)

# Create target variable with logic:
# If days_overdue > 90 AND calls_made > 10, very low likelihood of payment
will_pay = np.zeros(n_customers, dtype=int)

for i in range(n_customers):
    # Base probability of payment
    base_prob = 0.5
    
    # Apply logic for reduced payment likelihood
    if days_overdue[i] > 90 and calls_made[i] > 10:
        # Very low likelihood (10% chance)
        payment_prob = 0.10
    elif days_overdue[i] > 90:
        # Low likelihood (25% chance)
        payment_prob = 0.25
    elif calls_made[i] > 10:
        # Moderate likelihood (40% chance)
        payment_prob = 0.40
    elif days_overdue[i] < 30:
        # High likelihood (80% chance)
        payment_prob = 0.80
    else:
        # Default likelihood
        payment_prob = base_prob
    
    # Additional factors
    # Higher last payment increases likelihood
    if last_payment_amount[i] > 20000:
        payment_prob += 0.15
    
    # Lower amount due increases likelihood
    if amount_due[i] < 50000:
        payment_prob += 0.10
    
    # Higher income increases likelihood
    if estimated_annual_income[i] > 1500000:
        payment_prob += 0.10
    
    # Cap probability at 0.95
    payment_prob = min(payment_prob, 0.95)
    
    # Generate binary outcome
    will_pay[i] = 1 if np.random.random() < payment_prob else 0

# Create DataFrame
data = pd.DataFrame({
    'customer_name': customer_names,
    'days_overdue': days_overdue,
    'amount_due': amount_due,
    'calls_made': calls_made,
    'last_payment_amount': last_payment_amount,
    'estimated_annual_income': estimated_annual_income,
    'will_pay': will_pay
})

# Save to CSV
output_file = 'dataset.csv'
data.to_csv(output_file, index=False)

print(f"✓ Generated {n_customers} Indian customer records")
print(f"✓ Saved to {output_file}")
print(f"\nDataset Statistics:")
print(f"  - Payment rate: {will_pay.mean()*100:.2f}%")
print(f"  - Average days overdue: {days_overdue.mean():.2f}")
print(f"  - Average amount due: ₹{amount_due.mean():,.0f}")
print(f"  - Average calls made: {calls_made.mean():.2f}")
print(f"  - Average last payment: ₹{last_payment_amount.mean():,.0f}")
print(f"  - Average annual income: ₹{estimated_annual_income.mean():,.0f}")
print(f"\nSample data:")
print(data.head(10).to_string())
