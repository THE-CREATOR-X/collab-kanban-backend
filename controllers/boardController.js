const boardService = require('../services/boardService');

// POST /api/boards
const createBoard = async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }
    const board = await boardService.createBoard(req.user._id, title);
    res.status(201).json(board);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// GET /api/boards
const getUserBoards = async (req, res) => {
  try {
    const boards = await boardService.getUserBoards(req.user._id);
    res.status(200).json(boards);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// GET /api/boards/:id
const getBoardById = async (req, res) => {
  try {
    const board = await boardService.getBoardById(req.params.id, req.user._id.toString());
    res.status(200).json(board);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// POST /api/boards/:id/members
const addMember = async (req, res) => {
  try {
    const { memberId } = req.body;
    if (!memberId) {
      return res.status(400).json({ message: 'memberId is required' });
    }
    const board = await boardService.addMember(req.params.id, req.user._id.toString(), memberId);
    res.status(200).json(board);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// DELETE /api/boards/:id
const deleteBoard = async (req, res) => {
  try {
    await boardService.deleteBoard(req.params.id, req.user._id.toString());
    res.status(200).json({ message: 'Board deleted' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

module.exports = {
  createBoard,
  getUserBoards,
  getBoardById,
  addMember,
  deleteBoard,
};