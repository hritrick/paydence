"""
Paydence Model Training Script
Trains an XGBoost classifier to predict debt collection payment likelihood.
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from xgboost import XGBClassifier
import joblib

print("=" * 60)
print("PAYDENCE - Debt Collection AI Model Training")
print("=" * 60)

# Load dataset
print("\n[1/5] Loading dataset...")
data = pd.read_csv('dataset.csv')
print(f"✓ Loaded {len(data)} customer records")

# Prepare features and target
print("\n[2/5] Preparing features and target...")
X = data[['days_overdue', 'amount_due', 'calls_made', 'last_payment_amount', 'estimated_annual_income']]
y = data['will_pay']

print(f"  - Features: {list(X.columns)}")
print(f"  - Target distribution: {y.value_counts().to_dict()}")

# Split data into training and testing sets
print("\n[3/5] Splitting data (80% train, 20% test)...")
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
print(f"  - Training samples: {len(X_train)}")
print(f"  - Testing samples: {len(X_test)}")

# Train XGBoost Classifier
print("\n[4/5] Training XGBoost Classifier...")
model = XGBClassifier(
    n_estimators=100,
    max_depth=5,
    learning_rate=0.1,
    random_state=42,
    eval_metric='logloss'
)

model.fit(X_train, y_train)
print("✓ Model training complete")

# Make predictions
print("\n[5/5] Evaluating model performance...")
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)

print(f"\n{'='*60}")
print(f"MODEL PERFORMANCE")
print(f"{'='*60}")
print(f"Accuracy Score: {accuracy:.4f} ({accuracy*100:.2f}%)")
print(f"\nClassification Report:")
print(classification_report(y_test, y_pred, target_names=['Will Not Pay', 'Will Pay']))

print(f"\nConfusion Matrix:")
cm = confusion_matrix(y_test, y_pred)
print(f"                Predicted")
print(f"                No   Yes")
print(f"Actual   No    {cm[0][0]:4d} {cm[0][1]:4d}")
print(f"         Yes   {cm[1][0]:4d} {cm[1][1]:4d}")

# Feature importance
print(f"\nFeature Importance:")
for feature, importance in zip(X.columns, model.feature_importances_):
    print(f"  - {feature:25s}: {importance:.4f}")

# Save the trained model
model_file = 'paydence_model.pkl'
print(f"\n[SAVING] Saving trained model to {model_file}...")
joblib.dump(model, model_file)
print(f"✓ Model saved successfully")

print(f"\n{'='*60}")
print("Training completed successfully!")
print(f"{'='*60}")
