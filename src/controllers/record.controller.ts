import { Request, Response, NextFunction } from 'express';
import { dbAll, dbGet, dbRun } from '../config/database';

export const getRecords = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { type, category, startDate, endDate } = req.query;
    
    let query = 'SELECT * FROM records WHERE 1=1';
    const params: any[] = [];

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

    const records = await dbAll(query, params);
    res.json(records);
  } catch (error) {
    next(error);
  }
};

export const getRecordById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = req.params.id;
    const record = await dbGet('SELECT * FROM records WHERE id = ?', [id]);
    
    if (!record) {
      res.status(404).json({ error: 'Record not found' });
      return;
    }
    
    res.json(record);
  } catch (error) {
    next(error);
  }
};

export const createRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized: User not authenticated' });
      return;
    }
    const { amount, type, category, date, notes } = req.body;
    
    const result = await dbRun(
      'INSERT INTO records (amount, type, category, date, notes, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [amount, type, category, date, notes || null, req.user.id]
    );

    res.status(201).json({
      message: 'Record created successfully',
      recordId: result.id,
    });
  } catch (error) {
    next(error);
  }
};

export const updateRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = req.params.id;
    const { amount, type, category, date, notes } = req.body;

    const recordExists = await dbGet('SELECT id FROM records WHERE id = ?', [id]);
    if (!recordExists) {
      res.status(404).json({ error: 'Record not found' });
      return;
    }

    const updates: string[] = [];
    const params: any[] = [];
    
    if (amount !== undefined) { updates.push('amount = ?'); params.push(amount); }
    if (type) { updates.push('type = ?'); params.push(type); }
    if (category) { updates.push('category = ?'); params.push(category); }
    if (date) { updates.push('date = ?'); params.push(date); }
    if (notes !== undefined) { updates.push('notes = ?'); params.push(notes); }

    if (updates.length > 0) {
      params.push(id);
      await dbRun(
        `UPDATE records SET ${updates.join(', ')} WHERE id = ?`,
        params
      );
    }

    res.json({ message: 'Record updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const deleteRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = req.params.id;
    
    const recordExists = await dbGet('SELECT id FROM records WHERE id = ?', [id]);
    if (!recordExists) {
      res.status(404).json({ error: 'Record not found' });
      return;
    }

    await dbRun('DELETE FROM records WHERE id = ?', [id]);
    res.json({ message: 'Record deleted successfully' });
  } catch (error) {
    next(error);
  }
};
