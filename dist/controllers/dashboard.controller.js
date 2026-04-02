"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSummary = void 0;
const database_1 = require("../config/database");
const getSummary = async (req, res, next) => {
    try {
        const { startDate, endDate } = req.query;
        let dateFilter = '';
        const params = [];
        if (startDate) {
            dateFilter += ' AND date >= ?';
            params.push(startDate);
        }
        if (endDate) {
            dateFilter += ' AND date <= ?';
            params.push(endDate);
        }
        // Total income
        const incomeRow = await (0, database_1.dbGet)(`SELECT SUM(amount) as total FROM records WHERE type = 'income' ${dateFilter}`, params);
        const totalIncome = incomeRow?.total || 0;
        // Total expenses
        const expenseRow = await (0, database_1.dbGet)(`SELECT SUM(amount) as total FROM records WHERE type = 'expense' ${dateFilter}`, params);
        const totalExpenses = expenseRow?.total || 0;
        // Net balance
        const netBalance = totalIncome - totalExpenses;
        // Category-wise totals
        const categoryTotals = await (0, database_1.dbAll)(`SELECT category, type, SUM(amount) as total FROM records WHERE 1=1 ${dateFilter} GROUP BY category, type`, params);
        // Recent activity (last 5 records)
        const recentActivity = await (0, database_1.dbAll)(`SELECT * FROM records WHERE 1=1 ${dateFilter} ORDER BY date DESC, id DESC LIMIT 5`, params);
        res.json({
            totalIncome,
            totalExpenses,
            netBalance,
            categoryTotals,
            recentActivity,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getSummary = getSummary;
