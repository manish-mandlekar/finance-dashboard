import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { dbGet } from '../config/database';

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { username, password } = req.body;

    const user = await dbGet<{ id: number; username: string; role: string; status: string; password: string }>(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    if (!user) {
      res.status(401).json({ error: 'Invalid username or password' });
      return;
    }

    // Compare password with stored hash
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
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
    const token = jwt.sign(payload, secret, { expiresIn: '1d' });

    res.json({
      message: 'Login successful',
      token,
      user: payload,
    });
  } catch (error) {
    next(error);
  }
};
