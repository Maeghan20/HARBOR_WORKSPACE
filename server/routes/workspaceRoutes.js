const express = require('express');
const { getWorkspaces, getWorkspaceMembers } = require('../controllers/workspaceController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', getWorkspaces);
router.get('/:id/members', getWorkspaceMembers);

module.exports = router;
