"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUser = exports.createUser = exports.getUserById = exports.getUsers = void 0;
const database_1 = require("../config/database");
const getUsers = async (req, res, next) => {
    try {
        const users = await (0, database_1.dbAll)('SELECT id, username, role, status, created_at FROM users');
        res.json(users);
    }
    catch (error) {
        next(error);
    }
};
exports.getUsers = getUsers;
const getUserById = async (req, res, next) => {
    try {
        const id = req.params.id;
        const user = await (0, database_1.dbGet)('SELECT id, username, role, status, created_at FROM users WHERE id = ?', [id]);
        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        res.json(user);
    }
    catch (error) {
        next(error);
    }
};
exports.getUserById = getUserById;
const createUser = async (req, res, next) => {
    try {
        const { username, password, role } = req.body;
        // Simplification for assignment: Storing plain text password. In real app use bcrypt.
        const result = await (0, database_1.dbRun)('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, password, role]);
        res.status(201).json({
            message: 'User created successfully',
            userId: result.id,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createUser = createUser;
const updateUser = async (req, res, next) => {
    try {
        const id = req.params.id;
        const { role, status, password } = req.body;
        const userExists = await (0, database_1.dbGet)('SELECT id FROM users WHERE id = ?', [id]);
        if (!userExists) {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        const updates = [];
        const params = [];
        if (role) {
            updates.push('role = ?');
            params.push(role);
        }
        if (status) {
            updates.push('status = ?');
            params.push(status);
        }
        if (password) {
            updates.push('password = ?');
            params.push(password);
        }
        if (updates.length > 0) {
            params.push(id);
            await (0, database_1.dbRun)(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
        }
        res.json({ message: 'User updated successfully' });
    }
    catch (error) {
        next(error);
    }
};
exports.updateUser = updateUser;
