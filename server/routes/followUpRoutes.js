const express = require('express');
const {
  getFollowUps,
  createFollowUp,
  updateFollowUp,
  deleteFollowUp,
} = require('../controllers/followUpController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', getFollowUps);
router.post('/', createFollowUp);
router.patch('/:id', updateFollowUp);
router.delete('/:id', deleteFollowUp);

module.exports = router;
