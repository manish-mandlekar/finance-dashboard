import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export const errorHandler = (
  err: Error | any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('[Error Handler]', err);

  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      issues: err.errors,
    });
    return;
  }

  // Handle SQLite constraint errors
  if (err.code === 'SQLITE_CONSTRAINT') {
    if (err.message.includes('UNIQUE')) {
      res.status(409).json({
        error: 'Database constraint violation',
        details: 'A record with this unique field value already exists (e.g., duplicate username)',
      });
      return;
    }
    res.status(409).json({
      error: 'Database constraint violation',
    });
    return;
  }

  // Handle other database errors
  if (err.message && (err.message.includes('database') || err.message.includes('SQLITE'))) {
    res.status(500).json({
      error: 'Database error',
      details: process.env.NODE_ENV === 'development' ? err.message : 'An unexpected database error occurred',
    });
    return;
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({
      error: 'Invalid token',
    });
    return;
  }

  res.status(500).json({
    error: 'Internal Server Error',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
};
