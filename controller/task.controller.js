const db = require('../config/db');

const VALID_STATUSES = ['pending', 'in_progress', 'done'];

// POST /tasks - Task yaratish
const createTask = async (req, res) => {
  try {
    const { title, description, status, board_id } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Enter title" });
    }

    if (!board_id) {
      return res.status(400).json({ message: "Enter board_id" });
    }

    const boardCheck = await db.query(
      'SELECT id FROM boards WHERE id=$1 AND user_id=$2',
      [board_id, req.user.id]
    );

    if (!boardCheck.rows.length) {
      return res.status(404).json({ message: "Board not found" });
    }

    const taskStatus = VALID_STATUSES.includes(status) ? status : 'pending';

    const result = await db.query(
      `INSERT INTO tasks(title, description, status, board_id)
       VALUES($1, $2, $3, $4) RETURNING *`,
      [title.trim(), description || '', taskStatus, board_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('CreateTask error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /tasks/board/:boardId - Board bo'yicha tasklar (filter + search)
const getTasks = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { status, title } = req.query;
    const boardCheck = await db.query(
      'SELECT id FROM boards WHERE id=$1 AND user_id=$2',
      [boardId, req.user.id]
    );

    if (!boardCheck.rows.length) {
      return res.status(404).json({ message: "Board not found" });
    }

    // Dinamik query
    let query = 'SELECT * FROM tasks WHERE board_id=$1';
    const params = [boardId];
    let paramIndex = 2;

    // Status bo'yicha filter
    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ 
          message: `wrong status. valid values: ${VALID_STATUSES.join(', ')}` 
        });
      }
      query += ` AND status=$${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

 
    if (title) {
      query += ` AND title ILIKE $${paramIndex}`;
      params.push(`%${title}%`);
      paramIndex++;
    }

    query += ' ORDER BY created_at DESC';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('GetTasks error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /tasks/:id - Bitta taskni olish
const getTaskById = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT t.* 
       FROM tasks t
       JOIN boards b ON b.id = t.board_id
       WHERE t.id=$1 AND b.user_id=$2`,
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('GetTaskById error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// PUT /tasks/:id - Taskni yangilash
const updateTask = async (req, res) => {
  try {
    const { status, title, description } = req.body;

    // Hech bo'lmaganda bitta maydon bo'lishi kerak
    if (!status && !title && description === undefined) {
      return res.status(400).json({ message: "Updatable field must be provided." });
    }

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ 
        message: `wrong status. valid values: ${VALID_STATUSES.join(', ')}` 
      });
    }

    
    const taskCheck = await db.query(
      `SELECT t.id FROM tasks t
       JOIN boards b ON b.id = t.board_id
       WHERE t.id=$1 AND b.user_id=$2`,
      [req.params.id, req.user.id]
    );

    if (!taskCheck.rows.length) {
      return res.status(404).json({ message: "Task not found" });
    }

    const result = await db.query(
      `UPDATE tasks
       SET status      = COALESCE($1, status),
           title       = COALESCE($2, title),
           description = COALESCE($3, description),
           updated_at  = NOW()
       WHERE id=$4
       RETURNING *`,
      [status || null, title?.trim() || null, description ?? null, req.params.id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('UpdateTask error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE /tasks/:id - Taskni o'chirish
const deleteTask = async (req, res) => {
  try {
    // Task foydalanuvchiga tegishligini tekshirish
    const result = await db.query(
      `DELETE FROM tasks
       USING boards
       WHERE tasks.board_id = boards.id
         AND tasks.id = $1
         AND boards.user_id = $2
       RETURNING tasks.id, tasks.title`,
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted", task: result.rows[0] });
  } catch (err) {
    console.error('DeleteTask error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /tasks/status/:status - Ma'lum statusdagi barcha tasklar
const getTasksByStatus = async (req, res) => {
  try {
    const { status } = req.params;

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ 
        message: `wrong status. valid values: ${VALID_STATUSES.join(', ')}` 
      });
    }

    const result = await db.query(
      `SELECT t.*, b.name AS board_name
       FROM tasks t
       JOIN boards b ON b.id = t.board_id
       WHERE t.status = $1 AND b.user_id = $2
       ORDER BY t.created_at DESC`,
      [status, req.user.id]
    );

    res.json({
      status,
      count: result.rows.length,
      tasks: result.rows
    });
  } catch (err) {
    console.error('GetTasksByStatus error:', err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getTasksByStatus
};