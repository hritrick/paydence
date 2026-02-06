
import pandas as pd
import numpy as np

def augment_data(file_path):
    print(f"Loading data from {file_path}...")
    df = pd.read_csv(file_path)
    
    # 1. missed_payments
    # Approx 1 missed payment per 30 days overdue
    df['missed_payments'] = (df['days_overdue'] / 30).astype(int)
    
    # 2. partial_payment_flag
    # True when last_payment_amount > 0 AND last_payment_amount < amount_due
    df['partial_payment_flag'] = (df['last_payment_amount'] > 0) & (df['last_payment_amount'] < df['amount_due'])
    
    # 3. response_rate
    # Higher when will_pay = 1, lower when will_pay = 0
    # Inversely correlated with calls_made when no payment is made
    
    # Initialize with base rates based on will_pay
    # will_pay=1 -> High response likelihood (0.7 - 1.0)
    # will_pay=0 -> Low response likelihood (0.0 - 0.4)
    np.random.seed(42) # Ensure reproducibility but allowing logic variance
    
    # Vectorized calculation for response_rate
    conditions = [df['will_pay'] == 1, df['will_pay'] == 0]
    # Base rates
    base_rates = [np.random.uniform(0.7, 0.95, size=len(df)), np.random.uniform(0.1, 0.4, size=len(df))]
    df['response_rate'] = np.select(conditions, base_rates, default=0.5)
    
    # Apply correlation with calls_made (decay response rate as calls increase)
    # Effect is stronger for those who aren't paying (ignoring calls)
    call_decay = df['calls_made'] * 0.01
    df['response_rate'] = df['response_rate'] - call_decay
    
    # Ensure bounds [0, 1]
    df['response_rate'] = df['response_rate'].clip(0, 1)
    
    # 4. payment_consistency_score
    # Float between 0 and 1
    # Higher when missed_payments is low and last_payment_amount is frequent (implied by high last payment or consistency logic)
    
    # Start with a base score
    df['payment_consistency_score'] = 0.5
    
    # Penalize for missed payments (consistency drops as missed payments increase)
    df['payment_consistency_score'] -= (df['missed_payments'] * 0.1)
    
    # Reward for recent payment activity (last_payment_amount)
    # Using log scale to handle large variance in payment amounts
    payment_bonus = np.log1p(df['last_payment_amount']) * 0.02
    df['payment_consistency_score'] += payment_bonus
    
    # Intent Logic: Borrowers with high income and low payments reflect intent issues
    # High Income (> 15L) AND Low Payment (< 5000) -> Penalty
    high_income_mask = df['estimated_annual_income'] > 1500000
    low_payment_mask = df['last_payment_amount'] < 5000
    df.loc[high_income_mask & low_payment_mask, 'payment_consistency_score'] -= 0.3
    
    # Ability Logic: Borrowers with low income and partial payments reflect ability issues (but high consistency/effort)
    # Low Income (< 5L) AND Partial Payment -> Bonus (They are consistently trying despite low income)
    low_income_mask = df['estimated_annual_income'] < 500000
    df.loc[low_income_mask & df['partial_payment_flag'], 'payment_consistency_score'] += 0.2
    
    # Add some noise to make it realistic
    df['payment_consistency_score'] += np.random.normal(0, 0.05, size=len(df))
    
    # Ensure bounds [0, 1]
    df['payment_consistency_score'] = df['payment_consistency_score'].clip(0, 1)
    
    # Round floats for cleanliness
    df['response_rate'] = df['response_rate'].round(4)
    df['payment_consistency_score'] = df['payment_consistency_score'].round(4)
    
    # Save back to CSV
    print(f"Saving augmented data to {file_path}...")
    df.to_csv(file_path, index=False)
    print("Done.")
    
    # Display stats
    print("\nAugmented Data Samples:")
    print(df[['customer_name', 'missed_payments', 'response_rate', 'partial_payment_flag', 'payment_consistency_score']].head())

if __name__ == "__main__":
    augment_data('dataset.csv')
