from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np

app = Flask(__name__)
CORS(app, origins=[
    'https://vitalcheck-predict.vercel.app',
    'https://vitalcheck-backend.onrender.com',
    'http://localhost:5173',
])

# Load models and scalers once at startup
diabetes_model = joblib.load('models/diabetes_model.pkl')
diabetes_scaler = joblib.load('models/diabetes_scaler.pkl')

heart_model = joblib.load('models/heart_model.pkl')
heart_scaler = joblib.load('models/heart_scaler.pkl')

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


def get_feature_importance(model, field_names):
    """Extract feature importance from a model and return the top 5 factors."""
    if hasattr(model, 'feature_importances_'):
        importances = model.feature_importances_
    elif hasattr(model, 'coef_'):
        importances = np.abs(model.coef_[0])
    else:
        importances = None

    if importances is not None:
        paired = list(zip(field_names, importances.tolist()))
        paired.sort(key=lambda x: x[1], reverse=True)
        top_factors = [
            {"feature": FIELD_LABELS.get(name, name), "importance": round(imp, 4)}
            for name, imp in paired[:5]
        ]
    else:
        top_factors = []

    return top_factors


def run_prediction(model, scaler, field_names, data):
    """Validate input fields, scale features, and compute probability, risk tier, and top factors."""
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
    top_factors = get_feature_importance(model, field_names)

    return jsonify({
        "prediction": int(prediction),
        "probability": round(probability, 4),
        "category": category,
        "featureImportance": top_factors
    })


@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "message": "Flask API is running"})


@app.route('/predict/diabetes', methods=['POST'])
def predict_diabetes():
    return run_prediction(diabetes_model, diabetes_scaler, DIABETES_FIELDS, request.get_json())


@app.route('/predict/heart', methods=['POST'])
def predict_heart():
    return run_prediction(heart_model, heart_scaler, HEART_FIELDS, request.get_json())


if __name__ == '__main__':
    app.run(debug=True, port=5000)
