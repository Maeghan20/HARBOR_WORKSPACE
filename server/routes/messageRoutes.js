const express = require('express');
const {
  updateMessage,
  deleteMessage,
  toggleReaction,
  getThreadReplies,
  createThreadReply,
} = require('../controllers/messageController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(protect);
router.patch('/:id', updateMessage);
router.delete('/:id', deleteMessage);
router.post('/:id/reactions', toggleReaction);
router.get('/:id/replies', getThreadReplies);
router.post('/:id/replies', upload.array('files', 3), createThreadReply);

module.exports = router;
