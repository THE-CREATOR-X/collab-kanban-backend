const jwt = require('jsonwebtoken');
const User = require('../models/User');
const boardService = require('../services/boardService');
const cardService = require('../services/cardService');
const listService = require('../services/listService');

const initSocket = (io) => {
  // Middleware: authenticate every socket connection via JWT
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Not authorized, no token'));
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return next(new Error('User not found'));
      }
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Not authorized, token failed'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.user.name} (${socket.id})`);

    // Join a board room after verifying membership
    socket.on('board:join', async (boardId) => {
      try {
        await boardService.getBoardById(boardId, socket.user._id.toString());
        socket.join(`board:${boardId}`);
        socket.to(`board:${boardId}`).emit('presence:joined', {
          userId: socket.user._id,
          name: socket.user.name,
        });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    // Leave a board room
    socket.on('board:leave', (boardId) => {
      socket.leave(`board:${boardId}`);
      socket.to(`board:${boardId}`).emit('presence:left', {
        userId: socket.user._id,
        name: socket.user.name,
      });
    });

    // Create a card and broadcast it
    socket.on('card:create', async ({ boardId, listId, title }) => {
      try {
        await boardService.getBoardById(boardId, socket.user._id.toString());
        const card = await cardService.createCard(listId, boardId, title);
        io.to(`board:${boardId}`).emit('card:created', card);
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    // Move a card and broadcast the update
    socket.on('card:move', async ({ boardId, cardId, newListId, newOrder }) => {
      try {
        await boardService.getBoardById(boardId, socket.user._id.toString());
        const card = await cardService.moveCard(cardId, newListId, newOrder);
        io.to(`board:${boardId}`).emit('card:moved', card);
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    // Delete a card and broadcast it
    socket.on('card:delete', async ({ boardId, cardId }) => {
      try {
        await boardService.getBoardById(boardId, socket.user._id.toString());
        await cardService.deleteCard(cardId);
        io.to(`board:${boardId}`).emit('card:deleted', { cardId });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    // Create a list and broadcast it
    socket.on('list:create', async ({ boardId, title }) => {
      try {
        await boardService.getBoardById(boardId, socket.user._id.toString());
        const list = await listService.createList(boardId, title);
        io.to(`board:${boardId}`).emit('list:created', list);
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.user.name}`);
    });
  });
};

module.exports = initSocket;