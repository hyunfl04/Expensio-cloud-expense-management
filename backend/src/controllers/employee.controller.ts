import type { NextFunction, Request, Response } from 'express';
import * as employeeService from '../services/employee.service';

export async function listEmployeesHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await employeeService.listEmployees(req.auth!.tenantId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getEmployeeHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await employeeService.getEmployeeById(
      req.auth!.tenantId,
      String(req.params.id)
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createEmployeeHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await employeeService.createEmployee(
      req.auth!.tenantId,
      req.auth!.userId,
      { ...req.body, ipAddress: req.ip }
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function updateEmployeeHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await employeeService.updateEmployee(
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

export async function deactivateEmployeeHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await employeeService.deactivateEmployee(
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
