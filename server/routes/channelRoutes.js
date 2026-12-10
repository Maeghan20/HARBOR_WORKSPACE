const express = require('express');
const {
  getChannels,
  createChannel,
  joinChannel,
  markChannelRead,
} = require('../controllers/channelController');
const { getChannelMessages, createMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(protect);
router.get('/', getChannels);
router.post('/', createChannel);
router.post('/:id/join', joinChannel);
router.post('/:id/read', markChannelRead);
router.get('/:id/messages', getChannelMessages);
router.post('/:id/messages', upload.array('files', 3), createMessage);

module.exports = router;
