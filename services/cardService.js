const Card = require('../models/Card');

// Create a new card at the end of a list
const createCard = async (listId, boardId, title) => {
  const lastCard = await Card.findOne({ list: listId }).sort({ order: -1 });
  const nextOrder = lastCard ? lastCard.order + 1 : 1;

  const card = await Card.create({
    title,
    list: listId,
    board: boardId,
    order: nextOrder,
  });
  return card;
};

// Get all cards for a board (used to hydrate the whole board view at once)
const getCardsByBoard = async (boardId) => {
  const cards = await Card.find({ board: boardId }).sort({ order: 1 });
  return cards;
};

// Update a card's basic fields (title, description, assignees)
const updateCard = async (cardId, updates) => {
  const card = await Card.findById(cardId);
  if (!card) {
    const err = new Error('Card not found');
    err.statusCode = 404;
    throw err;
  }
  if (updates.title !== undefined) card.title = updates.title;
  if (updates.description !== undefined) card.description = updates.description;
  if (updates.assignees !== undefined) card.assignees = updates.assignees;
  await card.save();
  return card;
};

// Move a card to a different list and/or position
const moveCard = async (cardId, newListId, newOrder) => {
  const card = await Card.findById(cardId);
  if (!card) {
    const err = new Error('Card not found');
    err.statusCode = 404;
    throw err;
  }
  card.list = newListId;
  card.order = newOrder;
  await card.save();
  return card;
};

// Delete a card
const deleteCard = async (cardId) => {
  const card = await Card.findById(cardId);
  if (!card) {
    const err = new Error('Card not found');
    err.statusCode = 404;
    throw err;
  }
  await card.deleteOne();
};

module.exports = {
  createCard,
  getCardsByBoard,
  updateCard,
  moveCard,
  deleteCard,
};