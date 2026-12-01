import mongoose from "mongoose";
import Todo from "../models/todoModel.js";
import { isDbConnected, memoryTodos } from "../config/memoryStore.js";

const createTodo = async (req, res) => {
  try {
    if (isDbConnected()) {
      const savedTodo = await Todo.create({
        todo: req.body.todo,
        userId: req.userId,
      });
      return res
        .status(201)
        .json({ message: "Todo created successfully", todo: savedTodo });
    }
    if (!req.body.todo) {
      return res.status(400).json({ message: "Todo text is required" });
    }
    const savedTodo = {
      _id: new mongoose.Types.ObjectId().toString(),
      userId: String(req.userId),
      todo: req.body.todo,
      completed: Boolean(req.body.completed ?? false),
    };
    memoryTodos.push(savedTodo);
    res
      .status(201)
      .json({ message: "Todo created successfully", todo: savedTodo });
  } catch (err) {
    res.status(500).json({ message: "Failed to create todo" });
  }
};

const readTodos = async (req, res) => {
  const { completed } = req.query;
  try {
    if (isDbConnected()) {
      const filter = { userId: req.userId };
      if (completed !== undefined) {
        filter.completed = completed === "true";
      }
      const todos = await Todo.find(filter);
      return res
        .status(200)
        .json({ message: "Todos retrieved successfully", todos: todos });
    }
    const todos = memoryTodos.filter((t) => {
      if (String(t.userId) !== String(req.userId)) return false;
      if (completed !== undefined) return t.completed === (completed === "true");
      return true;
    });
    res
      .status(200)
      .json({ message: "Todos retrieved successfully", todos: todos });
  } catch (err) {
    res.status(500).json({ message: "Failed to retrieve todos" });
  }
};

const readTodo = async (req, res) => {
  const { id } = req.params;
  try {
    const todo = isDbConnected()
      ? await Todo.findOne({ _id: id, userId: req.userId })
      : memoryTodos.find(
          (t) => t._id === id && String(t.userId) === String(req.userId),
        );
    if (todo) {
      res
        .status(200)
        .json({ message: "Todo retrieved successfully", todo: todo });
    } else {
      res.status(404).json({ message: "Todo not found" });
    }
  } catch (err) {
    res.status(500).json({ message: "Failed to retrieve todo" });
  }
};

const updateTodo = async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  try {
    let updatedTodo = null;
    if (isDbConnected()) {
      updatedTodo = await Todo.findOneAndUpdate(
        { _id: id, userId: req.userId },
        updateData,
        { new: true },
      );
    } else {
      const idx = memoryTodos.findIndex(
        (t) => t._id === id && String(t.userId) === String(req.userId),
      );
      if (idx !== -1) {
        memoryTodos[idx] = { ...memoryTodos[idx], ...updateData, _id: id };
        updatedTodo = memoryTodos[idx];
      }
    }
    if (updatedTodo) {
      res
        .status(200)
        .json({ message: "Todo updated successfully", todo: updatedTodo });
    } else {
      res.status(404).json({ message: "Todo not found" });
    }
  } catch (err) {
    res.status(500).json({ message: "Failed to update todo" });
  }
};

const deleteTodo = async (req, res) => {
  const { id } = req.params;
  try {
    let deletedTodo = null;
    if (isDbConnected()) {
      deletedTodo = await Todo.findOneAndDelete({
        _id: id,
        userId: req.userId,
      });
    } else {
      const idx = memoryTodos.findIndex(
        (t) => t._id === id && String(t.userId) === String(req.userId),
      );
      if (idx !== -1) {
        deletedTodo = memoryTodos.splice(idx, 1)[0];
      }
    }
    if (deletedTodo) {
      res
        .status(200)
        .json({ message: "Todo deleted successfully", todo: deletedTodo });
    } else {
      res.status(404).json({ message: "Todo not found" });
    }
  } catch (err) {
    res.status(500).json({ message: "Failed to delete todo" });
  }
};

export { createTodo, readTodos, readTodo, updateTodo, deleteTodo };
