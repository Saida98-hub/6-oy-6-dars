const db = require('../config/db');

// POST /boards - Board yaratish
const createBoard = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Enter board name" });
    }

    const result = await db.query(
      'INSERT INTO boards(name, user_id) VALUES($1, $2) RETURNING *',
      [name.trim(), req.user.id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('CreateBoard error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /boards - Barcha boardlarni olish
const getBoards = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT b.*, 
              COUNT(t.id)::int AS task_count
       FROM boards b
       LEFT JOIN tasks t ON t.board_id = b.id
       WHERE b.user_id = $1
       GROUP BY b.id
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('GetBoards error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /boards/:id - Bitta boardni olish
const getBoardById = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT b.*,
              COUNT(t.id)::int AS task_count
       FROM boards b
       LEFT JOIN tasks t ON t.board_id = b.id
       WHERE b.id = $1 AND b.user_id = $2
       GROUP BY b.id`,
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "Board not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('GetBoardById error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// PUT /boards/:id - Boardni yangilash
const updateBoard = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Enter board name" });
    }

    const result = await db.query(
      `UPDATE boards 
       SET name = $1, updated_at = NOW()
       WHERE id = $2 AND user_id = $3
       RETURNING *`,
      [name.trim(), req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "Board not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('UpdateBoard error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE /boards/:id - Boardni o'chirish
const deleteBoard = async (req, res) => {
  try {
    const result = await db.query(
      'DELETE FROM boards WHERE id=$1 AND user_id=$2 RETURNING id, name',
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "Board not found" });
    }

    res.json({ message: "Board deleted", board: result.rows[0] });
  } catch (err) {
    console.error('DeleteBoard error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /boards/:id/task-count - Board bo'yicha vazifalar soni
const getTaskCount = async (req, res) => {
  try {
    const boardCheck = await db.query(
      'SELECT id FROM boards WHERE id=$1 AND user_id=$2',
      [req.params.id, req.user.id]
    );

    if (!boardCheck.rows.length) {
      return res.status(404).json({ message: "Board not found" });
    }

    const result = await db.query(
      `SELECT 
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
         COUNT(*) FILTER (WHERE status = 'in_progress')::int AS in_progress,
         COUNT(*) FILTER (WHERE status = 'done')::int AS done
       FROM tasks
       WHERE board_id = $1`,
      [req.params.id]
    );

    res.json({
      board_id: parseInt(req.params.id),
      ...result.rows[0]
    });
  } catch (err) {
    console.error('GetTaskCount error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /boards/stats - Har bir boardda statistika
const getBoardStats = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT 
         b.id AS board_id,
         b.name AS board_name,
         COUNT(t.id)::int AS total_tasks,
         COUNT(*) FILTER (WHERE t.status = 'pending')::int AS pending,
         COUNT(*) FILTER (WHERE t.status = 'in_progress')::int AS in_progress,
         COUNT(*) FILTER (WHERE t.status = 'done')::int AS done,
         CASE 
           WHEN COUNT(t.id) > 0 
           THEN ROUND(COUNT(*) FILTER (WHERE t.status = 'pending')::numeric / COUNT(t.id) * 100, 1)
           ELSE 0 
         END AS pending_percent,
         CASE 
           WHEN COUNT(t.id) > 0 
           THEN ROUND(COUNT(*) FILTER (WHERE t.status = 'in_progress')::numeric / COUNT(t.id) * 100, 1)
           ELSE 0 
         END AS in_progress_percent,
         CASE 
           WHEN COUNT(t.id) > 0 
           THEN ROUND(COUNT(*) FILTER (WHERE t.status = 'done')::numeric / COUNT(t.id) * 100, 1)
           ELSE 0 
         END AS done_percent
       FROM boards b
       LEFT JOIN tasks t ON t.board_id = b.id
       WHERE b.user_id = $1
       GROUP BY b.id, b.name
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('GetBoardStats error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  createBoard,
  getBoards,
  getBoardById,
  updateBoard,
  deleteBoard,
  getTaskCount,
  getBoardStats
};
