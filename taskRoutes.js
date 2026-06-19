const express = require('express');
const router = express.Router();
const {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  deleteAllTasks,
} = require('../controllers/taskController');

// Collection routes
router.route('/')
  .get(getAllTasks)       // GET    /api/tasks
  .post(createTask)      // POST   /api/tasks
  .delete(deleteAllTasks); // DELETE /api/tasks (clear all)

// Single-resource routes
router.route('/:id')
  .get(getTaskById)      // GET    /api/tasks/:id
  .put(updateTask)       // PUT    /api/tasks/:id
  .delete(deleteTask);   // DELETE /api/tasks/:id

// Partial update – status only
router.patch('/:id/status', updateTaskStatus); // PATCH /api/tasks/:id/status

module.exports = router;
