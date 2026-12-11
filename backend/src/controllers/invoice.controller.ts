import type { NextFunction, Request, Response } from 'express';
import * as invoiceService from '../services/invoice.service';

export async function listInvoicesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await invoiceService.listInvoices(
      req.auth!.tenantId,
      req.auth!.userId,
      req.auth!.role
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function uploadUrlHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await invoiceService.generatePresignedUpload(
      req.auth!.tenantId,
      req.auth!.userId,
      req.auth!.role,
      req.body
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createInvoiceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await invoiceService.createInvoiceMetadata(
      req.auth!.tenantId,
      req.auth!.userId,
      req.auth!.role,
      { ...req.body, ipAddress: req.ip }
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function processOcrHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await invoiceService.processInvoiceOcr(
      req.auth!.tenantId,
      req.auth!.userId,
      req.auth!.role,
      String(req.params.id),
      req.ip
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getInvoiceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await invoiceService.getInvoiceById(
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

export async function updateInvoiceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await invoiceService.updateInvoice(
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
