import type { NextFunction, Request, Response } from 'express';
import { ApprovalStatus } from '@prisma/client';
import * as approvalService from '../services/approval.service';

export async function listApprovalsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const status = req.query.status as ApprovalStatus | undefined;
    const data = await approvalService.listApprovals(
      req.auth!.tenantId,
      req.auth!.userId,
      req.auth!.role,
      status
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function listPendingApprovalsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await approvalService.listApprovals(
      req.auth!.tenantId,
      req.auth!.userId,
      req.auth!.role,
      ApprovalStatus.PENDING
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getApprovalHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await approvalService.getApprovalById(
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

export async function approveHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await approvalService.decideApproval(
      req.auth!.tenantId,
      req.auth!.userId,
      req.auth!.role,
      String(req.params.id),
      'APPROVE',
      req.body.comment,
      req.ip
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function rejectHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await approvalService.decideApproval(
      req.auth!.tenantId,
      req.auth!.userId,
      req.auth!.role,
      String(req.params.id),
      'REJECT',
      req.body.reason,
      req.ip
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
