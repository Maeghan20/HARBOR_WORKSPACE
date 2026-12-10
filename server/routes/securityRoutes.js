const express = require('express');
const {
  getSecurityReports,
  createSecurityReport,
  updateSecurityReport,
} = require('../controllers/securityController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/reports', getSecurityReports);
router.post('/reports', createSecurityReport);
router.patch('/reports/:id', updateSecurityReport);

module.exports = router;
