import json
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np

app = Flask(__name__)
CORS(app, origins=[
    'https://vitalcheck-predict.vercel.app',
    'https://vitalcheck-backend.onrender.com',
    'http://localhost:5173',
    'http://localhost:5174',
])

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, 'models')

# Load models, scalers, and age baselines once at startup
diabetes_model = joblib.load(os.path.join(MODELS_DIR, 'diabetes_model.pkl'))
diabetes_scaler = joblib.load(os.path.join(MODELS_DIR, 'diabetes_scaler.pkl'))

heart_model = joblib.load(os.path.join(MODELS_DIR, 'heart_model.pkl'))
heart_scaler = joblib.load(os.path.join(MODELS_DIR, 'heart_scaler.pkl'))

stroke_model = joblib.load(os.path.join(MODELS_DIR, 'stroke_model.pkl'))
stroke_scaler = joblib.load(os.path.join(MODELS_DIR, 'stroke_scaler.pkl'))

with open(os.path.join(MODELS_DIR, 'age_baselines.json'), 'r', encoding='utf-8') as f:
    AGE_BASELINES = json.load(f)

print("Models loaded successfully!")

DIABETES_FIELDS = [
    'HighBP', 'HighChol', 'CholCheck', 'BMI', 'Smoker', 'Stroke',
    'HeartDiseaseorAttack', 'PhysActivity', 'Fruits', 'Veggies',
    'HvyAlcoholConsump', 'AnyHealthcare', 'NoDocbcCost', 'GenHlth',
    'MentHlth', 'PhysHlth', 'DiffWalk', 'Sex', 'Age', 'Education', 'Income'
]

HEART_FIELDS = [
    'HighBP', 'HighChol', 'CholCheck', 'BMI', 'Smoker', 'Stroke',
    'Diabetes', 'PhysActivity', 'Fruits', 'Veggies',
    'HvyAlcoholConsump', 'AnyHealthcare', 'NoDocbcCost', 'GenHlth',
    'MentHlth', 'PhysHlth', 'DiffWalk', 'Sex', 'Age', 'Education', 'Income'
]

STROKE_FIELDS = [
    'HighBP', 'HighChol', 'CholCheck', 'BMI', 'Smoker', 'HeartDiseaseorAttack',
    'Diabetes', 'PhysActivity', 'Fruits', 'Veggies',
    'HvyAlcoholConsump', 'AnyHealthcare', 'NoDocbcCost', 'GenHlth',
    'MentHlth', 'PhysHlth', 'DiffWalk', 'Sex', 'Age', 'Education', 'Income'
]

FIELD_LABELS = {
    'HighBP': 'High Blood Pressure',
    'HighChol': 'High Cholesterol',
    'CholCheck': 'Cholesterol Check',
    'BMI': 'Body Mass Index',
    'Smoker': 'Smoking Status',
    'Stroke': 'Stroke History',
    'HeartDiseaseorAttack': 'Heart Disease History',
    'Diabetes': 'Diabetes Status',
    'PhysActivity': 'Physical Activity',
    'Fruits': 'Fruit Consumption',
    'Veggies': 'Vegetable Consumption',
    'HvyAlcoholConsump': 'Heavy Alcohol Use',
    'AnyHealthcare': 'Healthcare Access',
    'NoDocbcCost': 'Cost Barrier to Doctor',
    'GenHlth': 'General Health',
    'MentHlth': 'Mental Health Days',
    'PhysHlth': 'Physical Health Days',
    'DiffWalk': 'Difficulty Walking',
    'Sex': 'Sex',
    'Age': 'Age Bracket',
    'Education': 'Education Level',
    'Income': 'Income Level',
}


def get_patient_explanation(model, field_names, features_scaled):
    """
    Compute exact per-patient log-odds SHAP contributions for scaled linear models,
    falling back to global feature importances for tree-based models.
    """
    if hasattr(model, 'coef_'):
        # StandardScaler centers training means to 0, so coef * x_scaled is exact Linear SHAP
        raw_contribs = (model.coef_[0] * features_scaled[0]).tolist()
        total_abs = sum(abs(v) for v in raw_contribs) or 1.0
        paired = list(zip(field_names, raw_contribs))
        paired.sort(key=lambda x: abs(x[1]), reverse=True)
        return [
            {
                "feature": FIELD_LABELS.get(name, name),
                "importance": round(abs(val) / total_abs, 4),
                "contribution": round(val, 4),
                "direction": "increase" if val >= 0 else "decrease",
            }
            for name, val in paired[:5]
        ]

    if hasattr(model, 'feature_importances_'):
        importances = model.feature_importances_.tolist()
        paired = list(zip(field_names, importances))
        paired.sort(key=lambda x: x[1], reverse=True)
        return [
            {
                "feature": FIELD_LABELS.get(name, name),
                "importance": round(imp, 4),
                "contribution": round(imp, 4),
                "direction": "increase",
            }
            for name, imp in paired[:5]
        ]

    return []


def run_prediction(disease_key, model, scaler, field_names, data):
    """Validate input fields, scale features, and compute probability, risk tier, explanation, and baseline."""
    if data is None:
        return jsonify({"error": "No JSON body received"}), 400

    missing = [f for f in field_names if f not in data]
    if missing:
        return jsonify({"error": f"Missing required fields: {missing}"}), 400

    try:
        features = np.array([[float(data[f]) for f in field_names]])
    except (ValueError, TypeError):
        return jsonify({"error": "All fields must be numeric"}), 400

    features_scaled = scaler.transform(features)
    probability = float(model.predict_proba(features_scaled)[0][1])

    if probability >= 0.65:
        category = "High Risk"
    elif probability >= 0.35:
        category = "Moderate Risk"
    else:
        category = "Low Risk"

    prediction = 1 if probability >= 0.35 else 0
    top_factors = get_patient_explanation(model, field_names, features_scaled)

    age_key = str(int(round(float(data.get('Age', 5)))))
    baseline_pct = AGE_BASELINES.get(disease_key, {}).get(age_key)

    return jsonify({
        "prediction": int(prediction),
        "probability": round(probability, 4),
        "category": category,
        "featureImportance": top_factors,
        "baselineRisk": baseline_pct,
    })


@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "message": "Flask API is running", "models": ["diabetes", "heart", "stroke"]})


@app.route('/predict/diabetes', methods=['POST'])
def predict_diabetes():
    return run_prediction('diabetes', diabetes_model, diabetes_scaler, DIABETES_FIELDS, request.get_json())


@app.route('/predict/heart', methods=['POST'])
def predict_heart():
    return run_prediction('heart', heart_model, heart_scaler, HEART_FIELDS, request.get_json())


@app.route('/predict/stroke', methods=['POST'])
def predict_stroke():
    return run_prediction('stroke', stroke_model, stroke_scaler, STROKE_FIELDS, request.get_json())


if __name__ == '__main__':
    app.run(debug=True, port=5000)
