import sys
import os
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import app as flask_module


SAMPLE_BASE = {
    'HighBP': 0, 'HighChol': 0, 'CholCheck': 1, 'BMI': 22, 'Smoker': 0,
    'PhysActivity': 1, 'Fruits': 1, 'Veggies': 1, 'HvyAlcoholConsump': 0,
    'AnyHealthcare': 1, 'NoDocbcCost': 0, 'GenHlth': 1, 'MentHlth': 0,
    'PhysHlth': 0, 'DiffWalk': 0, 'Sex': 1, 'Age': 3, 'Education': 6, 'Income': 7,
}


class FlaskApiTests(unittest.TestCase):
    def setUp(self):
        self.client = flask_module.app.test_client()

    def test_health_endpoint(self):
        res = self.client.get('/health')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data['status'], 'ok')
        self.assertIn('stroke', data['models'])

    def test_predict_diabetes_success(self):
        payload = {**SAMPLE_BASE, 'Stroke': 0, 'HeartDiseaseorAttack': 0}
        res = self.client.post('/predict/diabetes', json=payload)
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIn(data['category'], ['Low Risk', 'Moderate Risk', 'High Risk'])
        self.assertEqual(len(data['featureImportance']), 5)
        self.assertIn('direction', data['featureImportance'][0])
        self.assertIsNotNone(data['baselineRisk'])

    def test_predict_heart_success(self):
        payload = {**SAMPLE_BASE, 'Stroke': 0, 'Diabetes': 0}
        res = self.client.post('/predict/heart', json=payload)
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIn('probability', data)
        self.assertEqual(len(data['featureImportance']), 5)

    def test_predict_stroke_success(self):
        payload = {**SAMPLE_BASE, 'HeartDiseaseorAttack': 0, 'Diabetes': 0}
        res = self.client.post('/predict/stroke', json=payload)
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIn('probability', data)
        self.assertEqual(len(data['featureImportance']), 5)

    def test_missing_fields_returns_400(self):
        res = self.client.post('/predict/stroke', json={'BMI': 25})
        self.assertEqual(res.status_code, 400)
        self.assertIn('Missing required fields', res.get_json()['error'])


if __name__ == '__main__':
    unittest.main()
