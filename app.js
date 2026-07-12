const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const boardRoutes = require('./routes/boardRoutes');
const cardRouterFlat = express.Router();
const { getCardsByBoard, updateCard, moveCard, deleteCard } = require('./controllers/cardController');
const { protect } = require('./middlewares/authMiddleware');

cardRouterFlat.get('/board/:boardId', protect, getCardsByBoard);
cardRouterFlat.patch('/:id', protect, updateCard);
cardRouterFlat.patch('/:id/move', protect, moveCard);
cardRouterFlat.delete('/:id', protect, deleteCard);

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/boards', boardRoutes);
app.use('/api/cards', cardRouterFlat);

app.get('/', (req, res) => {
  res.json({ message: 'API is running' });
});

module.exports = app;