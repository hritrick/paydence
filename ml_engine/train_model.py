import pandas as pd
import joblib
from xgboost import XGBClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

print("============================================================")
print("PAYDENCE - Debt Collection AI Model Training")
print("============================================================")

# 1. Load the New "Intent vs Ability" Dataset
try:
    print("[1/5] Loading dataset...")
    df = pd.read_csv('dataset.csv')
    print(f"✓ Loaded {len(df)} customer records")
except FileNotFoundError:
    print("❌ Error: 'dataset.csv' not found. Run augment_data.py first.")
    exit()

# 2. RENAME Columns to Match Your API (Critical Step!)
# The generator gave us snake_case, but the API expects PascalCase.
print("[2/5] preparing features and target...")
df = df.rename(columns={
    'estimated_annual_income': 'Annual_Income',
    'monthly_luxury_spend': 'Monthly_Luxury_Spend',
    'monthly_essential_spend': 'Monthly_Essential_Spend',
    'cibil_score': 'CIBIL_Score',
    'missed_payments': 'Missed_Payments_6M',
    'days_overdue': 'Days_Overdue',
    'savings_balance': 'Savings_Balance'
})

# 3. Define Features (X) and Target (y)
features = [
    'Annual_Income', 
    'Monthly_Luxury_Spend', 
    'Monthly_Essential_Spend', 
    'CIBIL_Score', 
    'Missed_Payments_6M', 
    'Days_Overdue', 
    'Savings_Balance'
]

# CHECK: Ensure all columns exist
missing_cols = [col for col in features if col not in df.columns]
if missing_cols:
    print(f"❌ Error: Missing columns in dataset: {missing_cols}")
    print("   Please re-run 'augment_data.py' to generate the correct data.")
    exit()

X = df[features]
y = df['Default_Risk_Label'] # Target is now 'Default_Risk_Label', NOT 'will_pay'

# 4. Split Data
print("[3/5] Splitting data...")
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# 5. Initialize XGBoost
# We use scale_pos_weight to handle the fact that Defaulters are rarer than payers
print("[4/5] Training XGBoost on 'Intent vs Ability' patterns...")
model = XGBClassifier(
    n_estimators=100, 
    learning_rate=0.1, 
    max_depth=5, 
    scale_pos_weight=3, 
    use_label_encoder=False, 
    eval_metric='logloss'
)

# 6. Train the Brain
model.fit(X_train, y_train)

# 7. Evaluate
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print(f"✓ Model Accuracy: {accuracy * 100:.2f}%")

# 8. Save the Brain
print("[5/5] Saving model...")
joblib.dump(model, 'paydence_model.pkl')
print("\n💾 Success! New 'paydence_model.pkl' saved.")
print("👉 NEXT STEP: Copy this file to your 'backend/' folder.")