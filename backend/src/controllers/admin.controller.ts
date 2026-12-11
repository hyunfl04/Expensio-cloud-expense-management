import type { NextFunction, Request, Response } from 'express';
import * as adminService from '../services/admin.service';

export async function listDepartmentsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.listDepartments(req.auth!.tenantId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createDepartmentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.createDepartment(
      req.auth!.tenantId,
      req.auth!.userId,
      { ...req.body, ipAddress: req.ip }
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function updateDepartmentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.updateDepartment(
      req.auth!.tenantId,
      req.auth!.userId,
      String(req.params.id),
      { ...req.body, ipAddress: req.ip }
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function deleteDepartmentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.deleteDepartment(
      req.auth!.tenantId,
      req.auth!.userId,
      String(req.params.id),
      req.ip
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function listCategoriesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.listCategories(req.auth!.tenantId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function listBudgetsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.listBudgets(req.auth!.tenantId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createBudgetHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.createBudget(
      req.auth!.tenantId,
      req.auth!.userId,
      { ...req.body, ipAddress: req.ip }
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function listAuditLogsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.listAuditLogs(req.auth!.tenantId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function listNotificationsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.listNotifications(
      req.auth!.tenantId,
      req.auth!.userId
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function markNotificationReadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.markNotificationRead(
      req.auth!.tenantId,
      req.auth!.userId,
      String(req.params.id)
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function markAllNotificationsReadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.markAllNotificationsRead(
      req.auth!.tenantId,
      req.auth!.userId
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
