import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { openApiSpec } from './config/openapi';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import {
  auditLogRouter,
  budgetRouter,
  categoryRouter,
  departmentRouter,
  notificationRouter,
} from './routes/admin.routes';
import approvalRouter from './routes/approval.routes';
import authRouter from './routes/auth.routes';
import employeeRouter from './routes/employee.routes';
import expenseRouter from './routes/expense.routes';
import invoiceRouter from './routes/invoice.routes';
import reportRouter from './routes/report.routes';

export function createApp() {
  const app = express();

  app.use(helmet());

  const allowedOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'expensio-backend',
      awsMode: env.AWS_MODE,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/docs.json', (_req, res) => {
    res.json(openApiSpec);
  });
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

  app.use('/api/auth', authLimiter, authRouter);
  app.use('/api/employees', employeeRouter);
  app.use('/api/departments', departmentRouter);
  app.use('/api/categories', categoryRouter);
  app.use('/api/budgets', budgetRouter);
  app.use('/api/audit-logs', auditLogRouter);
  app.use('/api/notifications', notificationRouter);
  app.use('/api/expenses', expenseRouter);
  app.use('/api/invoices', invoiceRouter);
  app.use('/api/approvals', approvalRouter);
  app.use('/api/reports', reportRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
