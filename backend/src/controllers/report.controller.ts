import type { NextFunction, Request, Response } from 'express';
import type { ExpenseStatus } from '@prisma/client';
import * as reportService from '../services/report.service';

function extractFilters(req: Request): reportService.ReportFilterParams {
  return {
    from: req.query.from as string | undefined,
    to: req.query.to as string | undefined,
    departmentId: req.query.departmentId as string | undefined,
    categoryId: req.query.categoryId as string | undefined,
    status: req.query.status as ExpenseStatus | undefined,
  };
}

export async function summaryReportHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await reportService.getReportSummary(
      req.auth!.tenantId,
      extractFilters(req)
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function monthlyReportHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await reportService.getMonthlyReport(
      req.auth!.tenantId,
      extractFilters(req)
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function departmentReportHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await reportService.getDepartmentReport(
      req.auth!.tenantId,
      extractFilters(req)
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function exportExcelHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const buffer = await reportService.generateExcelReport(
      req.auth!.tenantId,
      extractFilters(req)
    );
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="expensio-report-${new Date().toISOString().slice(0, 10)}.xlsx"`
    );
    res.send(buffer);
  } catch (err) {
    next(err);
  }
}

export async function exportPdfHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const buffer = await reportService.generatePdfReport(
      req.auth!.tenantId,
      extractFilters(req)
    );
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="expensio-report-${new Date().toISOString().slice(0, 10)}.pdf"`
    );
    res.send(buffer);
  } catch (err) {
    next(err);
  }
}
