const express = require('express');
const { register, login, getMe } = require('../controller/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');

const authRouter = express.Router();

// POST /auth/register - Ro'yxatdan o'tish
authRouter.post('/auth/register', register);

// POST /auth/login - Kirish
authRouter.post('/auth/login', login);

// GET /auth/me - O'z profilini ko'rish (token kerak)
authRouter.get('/auth/me', authMiddleware, getMe);

module.exports = authRouter;
