import type { RequestHandler } from "express";
import { ForbiddenError, UnauthorizedError } from "../errors";
import { verifyAccessToken } from "../modules/auth/jwt";
import type { UserRole } from "../modules/users/users.types";

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.header("authorization");

  if (!header?.startsWith("Bearer ")) {
    throw new UnauthorizedError("Envie o token no cabeçalho Authorization", "MISSING_TOKEN");
  }

  const token = header.slice(7).trim();

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, email: payload.email, role: payload.role };
    next();
  } catch {
    throw new UnauthorizedError("Token inválido ou expirado", "INVALID_TOKEN");
  }
};

export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      throw new UnauthorizedError("Não autenticado", "UNAUTHORIZED");
    }
    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError("Seu perfil não tem permissão para essa ação", "INSUFFICIENT_ROLE");
    }
    next();
  };
}

export function assertSelfOrAdmin(req: Parameters<RequestHandler>[0], userId: string) {
  if (!req.user) {
    throw new UnauthorizedError("Não autenticado", "UNAUTHORIZED");
  }
  if (req.user.role !== "admin" && req.user.id !== userId) {
    throw new ForbiddenError("Você só pode alterar o próprio perfil", "INSUFFICIENT_ROLE");
  }
}