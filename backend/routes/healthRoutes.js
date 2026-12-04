const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/verifyToken');
const { submitHealthData, getHistory, deleteRecord, getCoachPlan } = require('../controllers/healthController');

router.post('/submit', verifyToken, submitHealthData);
router.get('/history', verifyToken, getHistory);
router.delete('/:id', verifyToken, deleteRecord);
router.post('/coach', verifyToken, getCoachPlan);

module.exports = router;
