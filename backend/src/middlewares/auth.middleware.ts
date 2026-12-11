import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { UnauthorizedError } from '../utils/errors';
import { verifyAccessToken } from '../utils/jwt';

/**
 * Verifies JWT Bearer token and derives tenant_id strictly from the authenticated user record.
 * Never trusts tenant_id sent from client headers or body.
 */
export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Missing or invalid Authorization header');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new UnauthorizedError('Missing access token');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new UnauthorizedError('Invalid or expired access token');
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        tenantId: true,
        role: true,
        email: true,
        fullName: true,
        departmentId: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive || user.tenantId !== payload.tenantId) {
      throw new UnauthorizedError('User session is inactive or invalid');
    }

    req.auth = {
      userId: user.id,
      tenantId: user.tenantId,
      role: user.role,
      email: user.email,
      fullName: user.fullName,
      departmentId: user.departmentId,
    };

    next();
  } catch (err) {
    next(err);
  }
}
