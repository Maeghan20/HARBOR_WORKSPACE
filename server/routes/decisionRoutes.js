const express = require('express');
const {
  getDecisions,
  createDecision,
  updateDecision,
  deleteDecision,
} = require('../controllers/decisionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', getDecisions);
router.post('/', createDecision);
router.patch('/:id', updateDecision);
router.delete('/:id', deleteDecision);

module.exports = router;
