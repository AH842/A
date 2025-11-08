/**
 * Validation Middleware
 * Input validation and sanitization
 */

import { Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';

/**
 * Handle validation errors
 */
export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      messageAr: 'فشل التحقق من البيانات',
      errors: errors.array()
    });
    return;
  }
  
  next();
};

/**
 * Registration validation rules
 */
export const registerValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
  body('phone')
    .optional()
    .matches(/^(\+20|0)?1[0125]\d{8}$/)
    .withMessage('Invalid Egyptian phone number'),
  body('language')
    .optional()
    .isIn(['ar', 'en'])
    .withMessage('Language must be ar or en')
];

/**
 * Login validation rules
 */
export const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

/**
 * File upload validation
 */
export const validateFileUpload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.file) {
    res.status(400).json({
      success: false,
      message: 'No file uploaded',
      messageAr: 'لم يتم رفع أي ملف'
    });
    return;
  }

  const allowedMimeTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    'application/vnd.ms-excel' // .xls
  ];

  if (!allowedMimeTypes.includes(req.file.mimetype)) {
    res.status(400).json({
      success: false,
      message: 'Invalid file type. Only Excel files are allowed',
      messageAr: 'نوع الملف غير صالح. يُسمح فقط بملفات Excel'
    });
    return;
  }

  const maxSize = parseInt(process.env.MAX_FILE_SIZE || '52428800'); // 50MB
  if (req.file.size > maxSize) {
    res.status(400).json({
      success: false,
      message: 'File size exceeds 50MB limit',
      messageAr: 'حجم الملف يتجاوز الحد الأقصى 50 ميجابايت'
    });
    return;
  }

  next();
};

/**
 * Provider validation
 */
export const validateProvider = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { provider } = req.body;
  const validProviders = ['vodafone', 'orange', 'etisalat'];

  if (!provider || !validProviders.includes(provider.toLowerCase())) {
    res.status(400).json({
      success: false,
      message: 'Invalid provider. Must be vodafone, orange, or etisalat',
      messageAr: 'مزود خدمة غير صالح. يجب أن يكون فودافون أو أورانج أو اتصالات'
    });
    return;
  }

  next();
};
