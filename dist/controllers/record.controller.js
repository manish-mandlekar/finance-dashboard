"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteRecord = exports.updateRecord = exports.createRecord = exports.getRecordById = exports.getRecords = void 0;
const database_1 = require("../config/database");
const getRecords = async (req, res, next) => {
    try {
        const { type, category, startDate, endDate } = req.query;
        let query = 'SELECT * FROM records WHERE 1=1';
        const params = [];
        if (type) {
            query += ' AND type = ?';
            params.push(type);
        }
        if (category) {
            query += ' AND category = ?';
            params.push(category);
        }
        if (startDate) {
            query += ' AND date >= ?';
            params.push(startDate);
        }
        if (endDate) {
            query += ' AND date <= ?';
            params.push(endDate);
        }
        query += ' ORDER BY date DESC';
        const records = await (0, database_1.dbAll)(query, params);
        res.json(records);
    }
    catch (error) {
        next(error);
    }
};
exports.getRecords = getRecords;
const getRecordById = async (req, res, next) => {
    try {
        const id = req.params.id;
        const record = await (0, database_1.dbGet)('SELECT * FROM records WHERE id = ?', [id]);
        if (!record) {
            res.status(404).json({ error: 'Record not found' });
            return;
        }
        res.json(record);
    }
    catch (error) {
        next(error);
    }
};
exports.getRecordById = getRecordById;
const createRecord = async (req, res, next) => {
    try {
        if (!req.user)
            return; // ensure TS knows it's auth'd
        const { amount, type, category, date, notes } = req.body;
        const result = await (0, database_1.dbRun)('INSERT INTO records (amount, type, category, date, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)', [amount, type, category, date, notes || null, req.user.id]);
        res.status(201).json({
            message: 'Record created successfully',
            recordId: result.id,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createRecord = createRecord;
const updateRecord = async (req, res, next) => {
    try {
        const id = req.params.id;
        const { amount, type, category, date, notes } = req.body;
        const recordExists = await (0, database_1.dbGet)('SELECT id FROM records WHERE id = ?', [id]);
        if (!recordExists) {
            res.status(404).json({ error: 'Record not found' });
            return;
        }
        const updates = [];
        const params = [];
        if (amount !== undefined) {
            updates.push('amount = ?');
            params.push(amount);
        }
        if (type) {
            updates.push('type = ?');
            params.push(type);
        }
        if (category) {
            updates.push('category = ?');
            params.push(category);
        }
        if (date) {
            updates.push('date = ?');
            params.push(date);
        }
        if (notes !== undefined) {
            updates.push('notes = ?');
            params.push(notes);
        }
        if (updates.length > 0) {
            params.push(id);
            await (0, database_1.dbRun)(`UPDATE records SET ${updates.join(', ')} WHERE id = ?`, params);
        }
        res.json({ message: 'Record updated successfully' });
    }
    catch (error) {
        next(error);
    }
};
exports.updateRecord = updateRecord;
const deleteRecord = async (req, res, next) => {
    try {
        const id = req.params.id;
        const recordExists = await (0, database_1.dbGet)('SELECT id FROM records WHERE id = ?', [id]);
        if (!recordExists) {
            res.status(404).json({ error: 'Record not found' });
            return;
        }
        await (0, database_1.dbRun)('DELETE FROM records WHERE id = ?', [id]);
        res.json({ message: 'Record deleted successfully' });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteRecord = deleteRecord;
