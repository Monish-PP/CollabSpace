const express = require('express');
const { addBookmark, removeBookmark } = require('../controllers/bookmark.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validateObjectId } = require('../middleware/validate.middleware');

const router = express.Router();

router.post('/:id/bookmark', authenticate, validateObjectId('id'), addBookmark);
router.delete('/:id/bookmark', authenticate, validateObjectId('id'), removeBookmark);

module.exports = router;
