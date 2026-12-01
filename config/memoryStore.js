import mongoose from "mongoose";

export const memoryUsers = [];
export const memoryTodos = [];

export const isDbConnected = () => mongoose.connection.readyState === 1;
