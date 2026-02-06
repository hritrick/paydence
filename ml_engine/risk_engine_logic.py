
import pandas as pd
import numpy as np
import json

def calculate_risk_scores(input_file, output_file):
    print(f"Loading data from {input_file}...")
    df = pd.read_csv(input_file)
    
    # --- 1. Normalization & Pre-processing ---
    # Define logical maximums for normalization to keep it robust (avoid over-fitting to current batch max)
    MAX_MISSED_PAYMENTS = 6  # 6 months
    MAX_DAYS_OVERDUE = 180   # 6 months
    
    # 1. Normalized Missed Payments (Clipped 0-1)
    df['norm_missed'] = (df['missed_payments'] / MAX_MISSED_PAYMENTS).clip(0, 1)
    
    # 2. Normalized Days Overdue (Clipped 0-1)
    df['norm_overdue'] = (df['days_overdue'] / MAX_DAYS_OVERDUE).clip(0, 1)
    
    # 3. Inverse Response Rate (Higher response = Lower Risk)
    # If response_rate is high (1.0), risk contribution is 0.
    df['risk_response'] = 1 - df['response_rate']
    
    # 4. Inverse Consistency (Higher consistency = Lower Risk)
    df['risk_consistency'] = 1 - df['payment_consistency_score']
    
    # 5. Inverse Partial Payment (Partial payment = Lower Risk)
    # If partial_payment is True, risk contribution is 0. If False, risk is 1.
    df['risk_partial'] = (~df['partial_payment_flag']).astype(float)
    
    # --- 2. Risk Scoring Engine (Weighted) ---
    # Weights sum to 1.0 (or 100 on scaled score)
    # Priority on Missed Payments & Days Overdue
    W_MISSED = 0.35
    W_OVERDUE = 0.30
    W_CONSISTENCY = 0.20
    W_RESPONSE = 0.10
    W_PARTIAL = 0.05
    
    df['raw_risk_score'] = (
        (df['norm_missed'] * W_MISSED) +
        (df['norm_overdue'] * W_OVERDUE) +
        (df['risk_consistency'] * W_CONSISTENCY) +
        (df['risk_response'] * W_RESPONSE) +
        (df['risk_partial'] * W_PARTIAL)
    )
    
    # Scale to 0-100
    df['risk_score'] = (df['raw_risk_score'] * 100).round(0).astype(int)
    
    # --- 3. Risk Categories ---
    def get_category(score):
        if score <= 30: return "Low Risk"
        if score <= 60: return "Medium Risk"
        return "High Risk"
    
    df['risk_category'] = df['risk_score'].apply(get_category)
    
    # --- 4. Explainable Insights ---
    def generate_explanation(row):
        # Calculate contributions for this specific user
        contributions = {
            f"{int(row['missed_payments'])} missed payments": row['norm_missed'] * W_MISSED,
            f"{int(row['days_overdue'])} days overdue": row['norm_overdue'] * W_OVERDUE,
            "Low payment consistency": row['risk_consistency'] * W_CONSISTENCY,
            "Low response rate": row['risk_response'] * W_RESPONSE,
            "No recent partial payments": row['risk_partial'] * W_PARTIAL
        }
        
        # Determine strictness of explanation based on risk
        # For Low Risk, we might want to highlight what they seem to be doing well? 
        # The prompt asks "why the risk score is high, medium, or low".
        # If score is low, the top contributors to *risk* will be small, but they remain valid "negatives".
        # However, typically for Low Risk, the explanation assumes positive behavior. 
        # But per the prompt example "High Risk because:...", it implies explaining the *Level*.
        
        # Let's standardize: Identify the top 3 factors driving the score *upwards*. 
        # If the score is very low, it means these factors are 0 or low.
        
        sorted_factors = sorted(contributions.items(), key=lambda x: x[1], reverse=True)
        
        # Filter out negligible factors (e.g. contribution < 0.01) unless all are low
        significant_factors = [k for k, v in sorted_factors if v > 0.01]
        
        if not significant_factors:
            return "Good standing: Consistent payments and activity."
            
        top_factors = significant_factors[:3]
        return f"Main drivers: {', '.join(top_factors)}"

    df['risk_explanation'] = df.apply(generate_explanation, axis=1)
    
    # --- 5. Action Guidance ---
    def get_action(row):
        # Fatigue Handling
        # Thresholds: High calls (> 15) AND Very Low Response (< 0.1)
        if row['calls_made'] > 15 and row['response_rate'] < 0.1:
            return "Pause outreach – potential contact fatigue detected"
            
        category = row['risk_category']
        if category == "Low Risk":
            return "Gentle reminder via SMS"
        elif category == "Medium Risk":
            return "Scheduled follow-up call"
        else: # High Risk
            return "Priority call with escalation"

    df['recommended_action'] = df.apply(get_action, axis=1)
    
    # --- Output Selection ---
    output_columns = [
        'customer_name', 'risk_score', 'risk_category', 
        'risk_explanation', 'recommended_action',
        # Keep original columns for reference if needed, or stick to prompt's output format?
        # Prompt says "Return a structured output per customer with the following fields..."
        # But usually in a CSV pipelines we append. 
        # I will keep all columns to be safe, but ensure the requested ones are clearly visible.
        'days_overdue', 'amount_due', 'missed_payments', 
        'response_rate', 'partial_payment_flag', 'payment_consistency_score', 'calls_made'
    ]
    
    final_df = df[output_columns]
    
    print(f"Saving scored data to {output_file}...")
    final_df.to_csv(output_file, index=False)
    
    # Print Sample for Validation
    print("\n--- Sample Risk Scoring Results ---")
    print(final_df[['customer_name', 'risk_score', 'risk_category', 'recommended_action']].head(10).to_string())
    
    # Save a JSON sample for the user to see exact structure
    sample_records = final_df.head(5).to_dict(orient='records')
    print(f"\nJSON Structure Preview:\n{json.dumps(sample_records[0], indent=2)}")

if __name__ == "__main__":
    calculate_risk_scores('dataset.csv', 'risk_scored_dataset.csv')
