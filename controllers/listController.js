const listService = require('../services/listService');
const boardService = require('../services/boardService');

// POST /api/boards/:boardId/lists
const createList = async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }
    // verify membership before creating
    await boardService.getBoardById(req.params.boardId, req.user._id.toString());
    const list = await listService.createList(req.params.boardId, title);
    res.status(201).json(list);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// GET /api/boards/:boardId/lists
const getListsByBoard = async (req, res) => {
  try {
    await boardService.getBoardById(req.params.boardId, req.user._id.toString());
    const lists = await listService.getListsByBoard(req.params.boardId);
    res.status(200).json(lists);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// PATCH /api/lists/:id
const updateList = async (req, res) => {
  try {
    const list = await listService.updateList(req.params.id, req.body);
    res.status(200).json(list);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

// DELETE /api/lists/:id
const deleteList = async (req, res) => {
  try {
    await listService.deleteList(req.params.id);
    res.status(200).json({ message: 'List deleted' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message });
  }
};

module.exports = {
  createList,
  getListsByBoard,
  updateList,
  deleteList,
};