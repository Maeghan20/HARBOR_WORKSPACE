const express = require('express');
const {
  getFocusItems,
  createFocusItem,
  updateFocusItem,
  deleteFocusItem,
} = require('../controllers/focusController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', getFocusItems);
router.post('/', createFocusItem);
router.patch('/:id', updateFocusItem);
router.delete('/:id', deleteFocusItem);

module.exports = router;
