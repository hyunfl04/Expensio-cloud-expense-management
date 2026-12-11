import type { NextFunction, Request, Response } from 'express';
import * as authService from '../services/auth.service';

export async function registerCompanyHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.registerCompany({
      ...req.body,
      ipAddress: req.ip,
    });
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function loginHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.loginUser(req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function logoutHandler(
  _req: Request,
  res: Response
): Promise<void> {
  res.json({
    success: true,
    message: 'Signed out successfully. Discard access token on client.',
  });
}

export async function meHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await authService.getCurrentUser(
      req.auth!.userId,
      req.auth!.tenantId
    );
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}
