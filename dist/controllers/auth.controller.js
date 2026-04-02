"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = require("../config/database");
const login = async (req, res, next) => {
    try {
        const { username, password } = req.body;
        const user = await (0, database_1.dbGet)('SELECT * FROM users WHERE username = ? AND password = ?', [username, password]);
        if (!user) {
            res.status(401).json({ error: 'Invalid username or password' });
            return;
        }
        if (user.status !== 'active') {
            res.status(403).json({ error: 'User is inactive' });
            return;
        }
        const secret = process.env.JWT_SECRET || 'supersecretkey_dev';
        const payload = {
            id: user.id,
            username: user.username,
            role: user.role,
        };
        const token = jsonwebtoken_1.default.sign(payload, secret, { expiresIn: '1d' });
        res.json({
            message: 'Login successful',
            token,
            user: payload,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.login = login;
