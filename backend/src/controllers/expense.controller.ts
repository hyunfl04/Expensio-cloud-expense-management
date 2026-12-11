import type { NextFunction, Request, Response } from 'express';
import type { ExpenseStatus } from '@prisma/client';
import * as expenseService from '../services/expense.service';

export async function listExpensesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await expenseService.listExpenses(
      req.auth!.tenantId,
      req.auth!.userId,
      req.auth!.role,
      {
        status: req.query.status as ExpenseStatus | undefined,
        categoryId: req.query.categoryId as string | undefined,
        departmentId: req.query.departmentId as string | undefined,
        search: req.query.search as string | undefined,
      }
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getExpenseHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await expenseService.getExpenseById(
      req.auth!.tenantId,
      req.auth!.userId,
      req.auth!.role,
      String(req.params.id)
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createExpenseHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await expenseService.createExpense(
      req.auth!.tenantId,
      req.auth!.userId,
      { ...req.body, ipAddress: req.ip }
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function updateExpenseHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await expenseService.updateExpense(
      req.auth!.tenantId,
      req.auth!.userId,
      req.auth!.role,
      String(req.params.id),
      { ...req.body, ipAddress: req.ip }
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function deleteExpenseHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await expenseService.deleteExpense(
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

export async function submitExpenseHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await expenseService.submitExpense(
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
