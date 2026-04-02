import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import { dbAll, dbGet, dbRun } from '../config/database';

export const getUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const users = await dbAll('SELECT id, username, role, status, created_at FROM users');
    res.json(users);
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = req.params.id;
    const user = await dbGet('SELECT id, username, role, status, created_at FROM users WHERE id = ?', [id]);
    
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { username, password, role } = req.body;
    
    // Hash password using bcrypt
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await dbRun(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, hashedPassword, role]
    );

    res.status(201).json({
      message: 'User created successfully',
      userId: result.id,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = req.params.id;
    const { role, status, password } = req.body;

    const userExists = await dbGet('SELECT id FROM users WHERE id = ?', [id]);
    if (!userExists) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const updates: string[] = [];
    const params: any[] = [];
    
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
      const hashedPassword = await bcrypt.hash(password, 10);
      params.push(hashedPassword);
    }

    if (updates.length > 0) {
      params.push(id);
      await dbRun(
        `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
        params
      );
    }

    res.json({ message: 'User updated successfully' });
  } catch (error) {
    next(error);
  }
};
