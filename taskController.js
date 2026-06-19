const Task = require('../models/Task');

// ── Helpers ──────────────────────────────────────────────────────────────────

const sendSuccess = (res, statusCode, data, meta = {}) =>
  res.status(statusCode).json({ success: true, ...meta, data });

const sendError = (res, statusCode, message) =>
  res.status(statusCode).json({ success: false, message });

// ── GET /api/tasks ────────────────────────────────────────────────────────────
// Query params: status, priority, sort (e.g. -createdAt), page, limit
const getAllTasks = async (req, res) => {
  try {
    const { status, priority, sort = '-createdAt', page = 1, limit = 10 } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const skip = (Number(page) - 1) * Number(limit);

    const [tasks, total] = await Promise.all([
      Task.find(filter).sort(sort).skip(skip).limit(Number(limit)),
      Task.countDocuments(filter),
    ]);

    sendSuccess(res, 200, tasks, {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    sendError(res, 500, error.message);
  }
};

// ── GET /api/tasks/:id ────────────────────────────────────────────────────────
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return sendError(res, 404, 'Task not found');
    sendSuccess(res, 200, task);
  } catch (error) {
    // Malformed ObjectId
    if (error.kind === 'ObjectId') return sendError(res, 400, 'Invalid task ID');
    sendError(res, 500, error.message);
  }
};

// ── POST /api/tasks ───────────────────────────────────────────────────────────
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    const task = await Task.create({ title, description, status, priority, dueDate });
    sendSuccess(res, 201, task);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return sendError(res, 400, messages.join('. '));
    }
    sendError(res, 500, error.message);
  }
};

// ── PUT /api/tasks/:id ────────────────────────────────────────────────────────
const updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, status, priority, dueDate },
      { new: true, runValidators: true }
    );
    if (!task) return sendError(res, 404, 'Task not found');
    sendSuccess(res, 200, task);
  } catch (error) {
    if (error.kind === 'ObjectId') return sendError(res, 400, 'Invalid task ID');
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return sendError(res, 400, messages.join('. '));
    }
    sendError(res, 500, error.message);
  }
};

// ── PATCH /api/tasks/:id/status ───────────────────────────────────────────────
const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return sendError(res, 400, 'Status field is required');

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!task) return sendError(res, 404, 'Task not found');
    sendSuccess(res, 200, task);
  } catch (error) {
    if (error.kind === 'ObjectId') return sendError(res, 400, 'Invalid task ID');
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return sendError(res, 400, messages.join('. '));
    }
    sendError(res, 500, error.message);
  }
};

// ── DELETE /api/tasks/:id ─────────────────────────────────────────────────────
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return sendError(res, 404, 'Task not found');
    sendSuccess(res, 200, { message: 'Task deleted successfully' });
  } catch (error) {
    if (error.kind === 'ObjectId') return sendError(res, 400, 'Invalid task ID');
    sendError(res, 500, error.message);
  }
};

// ── DELETE /api/tasks ─────────────────────────────────────────────────────────
const deleteAllTasks = async (req, res) => {
  try {
    const result = await Task.deleteMany({});
    sendSuccess(res, 200, { message: `${result.deletedCount} tasks deleted` });
  } catch (error) {
    sendError(res, 500, error.message);
  }
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  deleteAllTasks,
};
