const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const verifyToken = require('../middleware/verifyToken');
const { submitHealthData, getCoachPlan } = require('../controllers/healthController');

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe('verifyToken middleware', () => {
  it('rejects requests without Authorization header', () => {
    const req = { headers: {} };
    const res = createMockRes();
    let called = false;
    verifyToken(req, res, () => { called = true; });
    assert.equal(called, false);
    assert.equal(res.statusCode, 401);
  });

  it('attaches userId for valid JWT', () => {
    process.env.JWT_SECRET = 'test-secret';
    const token = jwt.sign({ userId: 'user-123' }, process.env.JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createMockRes();
    let called = false;
    verifyToken(req, res, () => { called = true; });
    assert.equal(called, true);
    assert.equal(req.userId, 'user-123');
  });
});

describe('healthController validation and coach fallback', () => {
  it('rejects unsupported diseaseType', async () => {
    const req = { body: { diseaseType: 'unknown', inputData: { BMI: 24 } } };
    const res = createMockRes();
    await submitHealthData(req, res);
    assert.equal(res.statusCode, 400);
    assert.match(res.body.error, /stroke/);
  });

  it('returns clinical-rules 7-day plan when GEMINI_API_KEY is unset', async () => {
    delete process.env.GEMINI_API_KEY;
    const req = {
      body: {
        diseaseType: 'stroke',
        category: 'Moderate Risk',
        inputData: { PhysActivity: 0, Fruits: 0, Veggies: 1, Smoker: 0, BMI: 27, HighBP: 1 },
      },
    };
    const res = createMockRes();
    await getCoachPlan(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.source, 'clinical-rules');
    assert.equal(res.body.days.length, 4);
  });
});
