import { UserRole } from '@prisma/client';
import { Router } from 'express';
import {
  departmentReportHandler,
  exportExcelHandler,
  exportPdfHandler,
  monthlyReportHandler,
  summaryReportHandler,
} from '../controllers/report.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requireRoles } from '../middlewares/rbac.middleware';

const router = Router();

router.use(
  authenticate,
  requireRoles(UserRole.MANAGER, UserRole.ACCOUNTANT, UserRole.COMPANY_ADMIN)
);

router.get('/summary', summaryReportHandler);
router.get('/monthly', monthlyReportHandler);
router.get('/departments', departmentReportHandler);
router.get('/export/pdf', exportPdfHandler);
router.get('/export/excel', exportExcelHandler);

export default router;
