const express = require('express');
const {
  createBoard,
  getBoards,
  getBoardById,
  updateBoard,
  deleteBoard,
  getTaskCount,
  getBoardStats
} = require('../controller/board.controller');
const authMiddleware = require('../middleware/auth.middleware');

const boardRouter = express.Router();

// Barcha board routelari autentifikatsiya talab qiladi
boardRouter.use(authMiddleware);

// GET    /boards/stats   - Barcha boardlarda statistika (foizlar bilan)
boardRouter.get('/boards/stats', getBoardStats);

// GET    /boards         - Barcha boardlarni olish (task_count bilan)
boardRouter.get('/boards', getBoards);

// POST   /boards         - Board yaratish
boardRouter.post('/boards', createBoard);

// GET    /boards/:id              - Bitta board
boardRouter.get('/boards/:id', getBoardById);

// PUT    /boards/:id              - Boardni yangilash
boardRouter.put('/boards/:id', updateBoard);

// DELETE /boards/:id              - Boardni o'chirish
boardRouter.delete('/boards/:id', deleteBoard);

// GET    /boards/:id/task-count   - Board bo'yicha vazifalar soni
boardRouter.get('/boards/:id/task-count', getTaskCount);

module.exports = boardRouter;
