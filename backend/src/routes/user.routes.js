const express = require('express');
const { getMyProfile, updateMyProfile, getUserById } = require('../controllers/user.controller');
const { getMyBookmarks } = require('../controllers/bookmark.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate, validateObjectId } = require('../middleware/validate.middleware');
const { updateProfileValidator } = require('../validators/user.validator');

const router = express.Router();

router.get('/me', authenticate, getMyProfile);
router.put('/me', authenticate, updateProfileValidator, validate, updateMyProfile);
router.get('/me/bookmarks', authenticate, getMyBookmarks);
router.get('/:id', validateObjectId('id'), getUserById);

module.exports = router;
