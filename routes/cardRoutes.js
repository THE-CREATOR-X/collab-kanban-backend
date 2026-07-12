const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  createCard,
  getCardsByBoard,
  updateCard,
  moveCard,
  deleteCard,
} = require('../controllers/cardController');
const { protect } = require('../middlewares/authMiddleware');

// Nested route: POST /api/boards/:boardId/lists/:listId/cards
router.post('/', protect, createCard);

module.exports = router;