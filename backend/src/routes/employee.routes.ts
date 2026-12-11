import { UserRole } from '@prisma/client';
import { Router } from 'express';
import {
  createEmployeeHandler,
  deactivateEmployeeHandler,
  getEmployeeHandler,
  listEmployeesHandler,
  updateEmployeeHandler,
} from '../controllers/employee.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requireRoles } from '../middlewares/rbac.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  createEmployeeSchema,
  updateEmployeeSchema,
} from '../validators/schemas';

const router = Router();

router.use(authenticate, requireRoles(UserRole.COMPANY_ADMIN));

router.get('/', listEmployeesHandler);
router.post('/', validate({ body: createEmployeeSchema }), createEmployeeHandler);
router.get('/:id', getEmployeeHandler);
router.put('/:id', validate({ body: updateEmployeeSchema }), updateEmployeeHandler);
router.delete('/:id', deactivateEmployeeHandler);

export default router;
