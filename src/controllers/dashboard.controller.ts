import { Request, Response, NextFunction } from 'express';
import { dbAll, dbGet } from '../config/database';

export const getSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { startDate, endDate } = req.query;

    let dateFilter = '';
    const params: any[] = [];

    if (startDate) {
      dateFilter += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      dateFilter += ' AND date <= ?';
      params.push(endDate);
    }

    // Total income
    const incomeRow = await dbGet<{ total: number }>(
      `SELECT SUM(amount) as total FROM records WHERE type = 'income' ${dateFilter}`,
      params
    );
    const totalIncome = incomeRow?.total || 0;

    // Total expenses
    const expenseRow = await dbGet<{ total: number }>(
      `SELECT SUM(amount) as total FROM records WHERE type = 'expense' ${dateFilter}`,
      params
    );
    const totalExpenses = expenseRow?.total || 0;

    // Net balance
    const netBalance = totalIncome - totalExpenses;

    // Category-wise totals
    const categoryTotals = await dbAll<{ category: string; type: string; total: number }>(
      `SELECT category, type, SUM(amount) as total FROM records WHERE 1=1 ${dateFilter} GROUP BY category, type`,
      params
    );

    // Recent activity (last 5 records)
    const recentActivity = await dbAll(
      `SELECT * FROM records WHERE 1=1 ${dateFilter} ORDER BY date DESC, id DESC LIMIT 5`,
      params
    );

    res.json({
      totalIncome,
      totalExpenses,
      netBalance,
      categoryTotals,
      recentActivity,
    });
  } catch (error) {
    next(error);
  }
};
