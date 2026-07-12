const List = require('../models/List');

// Create a new list at the end of the board's current lists
const createList = async (boardId, title) => {
  const lastList = await List.findOne({ board: boardId }).sort({ order: -1 });
  const nextOrder = lastList ? lastList.order + 1 : 1;

  const list = await List.create({
    title,
    board: boardId,
    order: nextOrder,
  });
  return list;
};

// Get all lists for a board, sorted by order
const getListsByBoard = async (boardId) => {
  const lists = await List.find({ board: boardId }).sort({ order: 1 });
  return lists;
};

// Update a list (title or order)
const updateList = async (listId, updates) => {
  const list = await List.findById(listId);
  if (!list) {
    const err = new Error('List not found');
    err.statusCode = 404;
    throw err;
  }
  if (updates.title !== undefined) list.title = updates.title;
  if (updates.order !== undefined) list.order = updates.order;
  await list.save();
  return list;
};

// Delete a list
const deleteList = async (listId) => {
  const list = await List.findById(listId);
  if (!list) {
    const err = new Error('List not found');
    err.statusCode = 404;
    throw err;
  }
  await list.deleteOne();
};

module.exports = {
  createList,
  getListsByBoard,
  updateList,
  deleteList,
};