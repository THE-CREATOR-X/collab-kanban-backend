const Board = require('../models/Board');

// Create a new board, owner is automatically a member
const createBoard = async (userId, title) => {
  const board = await Board.create({
    title,
    owner: userId,
    members: [userId],
  });
  return board;
};

// Get all boards where the user is owner or member
const getUserBoards = async (userId) => {
  const boards = await Board.find({ members: userId }).sort({ updatedAt: -1 });
  return boards;
};

// Get a single board, but only if the user is a member
const getBoardById = async (boardId, userId) => {
  const board = await Board.findById(boardId);
  if (!board) {
    const err = new Error('Board not found');
    err.statusCode = 404;
    throw err;
  }
  if (!board.members.some((memberId) => memberId.toString() === userId)) {
    const err = new Error('Not authorized to access this board');
    err.statusCode = 403;
    throw err;
  }
  return board;
};

// Add a member to a board (owner only)
const addMember = async (boardId, userId, newMemberId) => {
  const board = await Board.findById(boardId);
  if (!board) {
    const err = new Error('Board not found');
    err.statusCode = 404;
    throw err;
  }
  if (board.owner.toString() !== userId) {
    const err = new Error('Only the owner can add members');
    err.statusCode = 403;
    throw err;
  }
  if (!board.members.some((memberId) => memberId.toString() === newMemberId)) {
    board.members.push(newMemberId);
    await board.save();
  }
  return board;
};

// Delete a board (owner only)
const deleteBoard = async (boardId, userId) => {
  const board = await Board.findById(boardId);
  if (!board) {
    const err = new Error('Board not found');
    err.statusCode = 404;
    throw err;
  }
  if (board.owner.toString() !== userId) {
    const err = new Error('Only the owner can delete this board');
    err.statusCode = 403;
    throw err;
  }
  await board.deleteOne();
};

module.exports = {
  createBoard,
  getUserBoards,
  getBoardById,
  addMember,
  deleteBoard,
};