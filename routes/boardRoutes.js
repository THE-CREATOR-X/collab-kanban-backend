const express = require('express');
const router = express.Router();
const listRoutes = require('./listRoutes');
const {
  createBoard,
  getUserBoards,
  getBoardById,
  addMember,
  deleteBoard,
} = require('../controllers/boardController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/', protect, createBoard);
router.get('/', protect, getUserBoards);
router.get('/:id', protect, getBoardById);
router.post('/:id/members', protect, addMember);
router.delete('/:id', protect, deleteBoard);
router.use('/:boardId/lists',listRoutes);

module.exports = router;