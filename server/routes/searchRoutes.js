const express = require('express');
const { searchMessages } = require('../controllers/searchController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', searchMessages);

module.exports = router;
