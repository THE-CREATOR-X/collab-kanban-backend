const express = require('express');
const router = express.Router({ mergeParams: true }); // mergeParams lets this access :boardId from the parent router
const cardRoutes = require('./cardRoutes');
const {
  createList,
  getListsByBoard,
  updateList,
  deleteList,
} = require('../controllers/listController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/', protect, createList);
router.get('/', protect, getListsByBoard);
router.patch('/:id', protect, updateList);
router.delete('/:id', protect, deleteList);
router.use('/:listId/cards', cardRoutes);

module.exports = router;