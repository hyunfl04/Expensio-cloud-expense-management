import { UserRole } from '@prisma/client';
import { Router } from 'express';
import {
  createBudgetHandler,
  createDepartmentHandler,
  deleteDepartmentHandler,
  listAuditLogsHandler,
  listBudgetsHandler,
  listCategoriesHandler,
  listDepartmentsHandler,
  listNotificationsHandler,
  markAllNotificationsReadHandler,
  markNotificationReadHandler,
  updateDepartmentHandler,
} from '../controllers/admin.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requireRoles } from '../middlewares/rbac.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createBudgetSchema, departmentSchema } from '../validators/schemas';

export const departmentRouter = Router();
departmentRouter.use(authenticate);
departmentRouter.get('/', listDepartmentsHandler);
departmentRouter.post(
  '/',
  requireRoles(UserRole.COMPANY_ADMIN),
  validate({ body: departmentSchema }),
  createDepartmentHandler
);
departmentRouter.put(
  '/:id',
  requireRoles(UserRole.COMPANY_ADMIN),
  validate({ body: departmentSchema.partial() }),
  updateDepartmentHandler
);
departmentRouter.delete(
  '/:id',
  requireRoles(UserRole.COMPANY_ADMIN),
  deleteDepartmentHandler
);

export const categoryRouter = Router();
categoryRouter.use(authenticate);
categoryRouter.get('/', listCategoriesHandler);

export const budgetRouter = Router();
budgetRouter.use(authenticate);
budgetRouter.get(
  '/',
  requireRoles(UserRole.ACCOUNTANT, UserRole.COMPANY_ADMIN),
  listBudgetsHandler
);
budgetRouter.post(
  '/',
  requireRoles(UserRole.COMPANY_ADMIN),
  validate({ body: createBudgetSchema }),
  createBudgetHandler
);

export const auditLogRouter = Router();
auditLogRouter.use(authenticate, requireRoles(UserRole.COMPANY_ADMIN));
auditLogRouter.get('/', listAuditLogsHandler);

export const notificationRouter = Router();
notificationRouter.use(authenticate);
notificationRouter.get('/', listNotificationsHandler);
notificationRouter.patch('/read-all', markAllNotificationsReadHandler);
notificationRouter.patch('/:id/read', markNotificationReadHandler);
