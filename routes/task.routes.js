const express = require('express');
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getTasksByStatus
} = require('../controller/task.controller');
const authMiddleware = require('../middleware/auth.middleware');

const taskRouter = express.Router();

// Barcha task routelari autentifikatsiya talab qiladi
taskRouter.use(authMiddleware);

// GET  /tasks/status/:status   - Ma'lum statusdagi barcha tasklar
// Bu route /:id dan OLDIN bo'lishi kerak, aks holda "status" id sifatida olinadi
taskRouter.get('/tasks/status/:status', getTasksByStatus);

// POST /tasks              Task yaratish
taskRouter.post('/tasks', createTask);

// GET  /tasks/board/:boardId   Board bo'yicha tasklar
taskRouter.get('/tasks/board/:boardId', getTasks);

// GET  /tasks/:id     Bitta task
taskRouter.get('/tasks/:id', getTaskById);

// PUT  /tasks/:id     Taskni yangilash
taskRouter.put('/tasks/:id', updateTask);

// DELETE /tasks/:id   Taskni o'chirish
taskRouter.delete('/tasks/:id', deleteTask);

module.exports = taskRouter;
