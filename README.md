# Paydence - Debt Collection AI

A complete AI-powered debt collection system with ML prediction engine and production-ready REST API.

## 🎯 Features

- **ML Engine**: XGBoost-based payment likelihood prediction (66.50% accuracy)
- **REST API**: FastAPI backend with automatic OpenAPI documentation
- **Risk Segmentation**: Automatic classification into High/Medium/Low risk
- **CORS Enabled**: Ready for frontend integration
- **Production Ready**: Comprehensive error handling and validation

## 📁 Project Structure

```
paydence/
├── ml_engine/
│   ├── generate_data.py       # Synthetic data generation
│   ├── train_model.py          # XGBoost model training
│   ├── dataset.csv             # Training dataset (1,000 records)
│   └── paydence_model.pkl      # Trained model
└── backend/
    ├── main.py                 # FastAPI application
    └── requirements.txt        # Dependencies
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Start API Server

```bash
python3 main.py
```

Server runs at: `http://localhost:8000`

### 3. Make Predictions

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "days_overdue": 120,
    "amount_due": 3500.00,
    "calls_made": 15,
    "last_payment_amount": 500.00
  }'
```

**Response:**
```json
{
  "risk_score": 0.5823,
  "segment": "Medium Risk"
}
```

## 📊 API Endpoints

### Health Check
```
GET /
```

Returns API status.

### Predict Payment Likelihood
```
POST /predict
```

**Request Body:**
- `days_overdue` (int): Days payment is overdue (0-365)
- `amount_due` (float): Outstanding amount
- `calls_made` (int): Number of collection calls
- `last_payment_amount` (float): Last payment amount

**Response:**
- `risk_score` (float): Probability of payment (0-1)
- `segment` (string): "High Risk", "Medium Risk", or "Low Risk"

### Interactive Documentation
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 🧪 ML Model Details

**Algorithm:** XGBoost Classifier

**Performance:**
- Accuracy: 66.50%
- Precision (Will Pay): 60%
- Recall (Will Pay): 53%

**Feature Importance:**
1. Days Overdue: 29.69%
2. Calls Made: 27.74%
3. Last Payment Amount: 23.87%
4. Amount Due: 18.70%

## 🔐 Risk Segmentation

- **High Risk**: `risk_score < 0.3` - Low payment likelihood
- **Medium Risk**: `0.3 ≤ risk_score ≤ 0.7` - Moderate payment likelihood
- **Low Risk**: `risk_score > 0.7` - High payment likelihood

## 📦 Dependencies

- FastAPI 0.109.0
- Uvicorn 0.27.0
- XGBoost 2.0.3
- Pandas 2.1.4
- NumPy 1.26.3
- Joblib 1.3.2
- Pydantic 2.5.3

## 🛠️ Development

### Regenerate Dataset
```bash
cd ml_engine
python3 generate_data.py
```

### Retrain Model
```bash
cd ml_engine
python3 train_model.py
```

## 📝 License

MIT

## 🤝 Contributing

Pull requests welcome!

---

Built with ❤️ for smarter debt collection
