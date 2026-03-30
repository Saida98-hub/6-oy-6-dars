const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRouter  = require('./routes/auth.routes');
const boardRouter = require('./routes/board.routes');
const taskRouter  = require('./routes/task.routes');

const app = express();
const PORT = process.env.PORT || 4001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use(authRouter);
app.use(boardRouter);
app.use(taskRouter);

// Health check
app.get('/', (req, res) => {
  res.json({ 
    message: "TaskFlow API is working ✅",
    version: "1.0.0",
    endpoints: {
      auth: {
        register : "POST /auth/register",
        login    : "POST /auth/login",
        me       : "GET  /auth/me  (token)"
      },
      boards: {
        list      : "GET    /boards",
        create    : "POST   /boards",
        getOne    : "GET    /boards/:id",
        update    : "PUT    /boards/:id",
        delete    : "DELETE /boards/:id",
        taskCount : "GET    /boards/:id/task-count",
        stats     : "GET    /boards/stats"
      },
      tasks: {
        create    : "POST   /tasks",
        byBoard   : "GET    /tasks/board/:boardId  [?status=&title=]",
        getOne    : "GET    /tasks/:id",
        update    : "PUT    /tasks/:id",
        delete    : "DELETE /tasks/:id",
        byStatus  : "GET    /tasks/status/:status"
      }
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "endpoint is not available" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error:', err);
  res.status(500).json({ message: "Server error" });
});