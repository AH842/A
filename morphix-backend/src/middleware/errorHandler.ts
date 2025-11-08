/**
 * Error Handler Middleware
 * Centralized error handling for the application
 */

import { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

/**
 * Global error handler
 */
export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  // Log error for debugging
  console.error('Error:', {
    statusCode,
    message,
    stack: err.stack,
    path: req.path,
    method: req.method
  });

  // Send error response
  res.status(statusCode).json({
    success: false,
    message,
    messageAr: getArabicErrorMessage(message),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

/**
 * Get Arabic translation for common error messages
 */
const getArabicErrorMessage = (message: string): string => {
  const translations: { [key: string]: string } = {
    'Internal server error': 'خطأ داخلي في الخادم',
    'Not found': 'غير موجود',
    'Unauthorized': 'غير مصرح',
    'Forbidden': 'محظور',
    'Bad request': 'طلب غير صالح',
    'Invalid or expired token': 'رمز المصادقة غير صالح أو منتهي الصلاحية',
    'File not found': 'الملف غير موجود',
    'Analysis not found': 'التحليل غير موجود',
    'User not found': 'المستخدم غير موجود',
    'Invalid credentials': 'بيانات الاعتماد غير صالحة'
  };

  return translations[message] || 'حدث خطأ ما';
};

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    messageAr: 'المسار غير موجود',
    path: req.path
  });
};

/**
 * Create operational error
 */
export const createError = (message: string, statusCode: number = 500): AppError => {
  const error: AppError = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
};
