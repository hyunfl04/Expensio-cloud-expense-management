import { UserRole } from '@prisma/client';
import { Router } from 'express';
import {
  approveHandler,
  getApprovalHandler,
  listApprovalsHandler,
  listPendingApprovalsHandler,
  rejectHandler,
} from '../controllers/approval.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requireRoles } from '../middlewares/rbac.middleware';
import { validate } from '../middlewares/validate.middleware';
import { approveRequestSchema, rejectRequestSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate, requireRoles(UserRole.MANAGER, UserRole.COMPANY_ADMIN));

router.get('/', listApprovalsHandler);
router.get('/pending', listPendingApprovalsHandler);
router.get('/:id', getApprovalHandler);
router.post('/:id/approve', validate({ body: approveRequestSchema }), approveHandler);
router.post('/:id/reject', validate({ body: rejectRequestSchema }), rejectHandler);

export default router;
