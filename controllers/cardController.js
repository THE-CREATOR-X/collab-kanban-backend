const cardService = require('../services/cardService');
const boardService = require('../services/boardService');

// POST /api/boards/:boardId/lists/:listId/cards
const createCard = async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }
    await boardService.getBoardById(req.params.boardId, req.user._id.toString());
    const card = await cardService.createCard(req.params.listId, req.params.boardId, title);
    res.status(201).json(card);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// GET /api/boards/:boardId/cards  (all cards on a board, for initial load)
const getCardsByBoard = async (req, res) => {
  try {
    await boardService.getBoardById(req.params.boardId, req.user._id.toString());
    const cards = await cardService.getCardsByBoard(req.params.boardId);
    res.status(200).json(cards);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// PATCH /api/cards/:id
const updateCard = async (req, res) => {
  try {
    const card = await cardService.updateCard(req.params.id, req.body);
    res.status(200).json(card);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// PATCH /api/cards/:id/move
const moveCard = async (req, res) => {
  try {
    const { listId, order } = req.body;
    if (!listId || order === undefined) {
      return res.status(400).json({ message: 'listId and order are required' });
    }
    const card = await cardService.moveCard(req.params.id, listId, order);
    res.status(200).json(card);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// DELETE /api/cards/:id
const deleteCard = async (req, res) => {
  try {
    await cardService.deleteCard(req.params.id);
    res.status(200).json({ message: 'Card deleted' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

module.exports = {
  createCard,
  getCardsByBoard,
  updateCard,
  moveCard,
  deleteCard,
};