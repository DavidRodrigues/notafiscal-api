import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import type { UserRole } from "../users/users.types";

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET, {
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });

  if (typeof decoded === "string") {
    throw new Error("Payload de token inválido");
  }

  const { sub, email, role } = decoded as jwt.JwtPayload & Partial<AccessTokenPayload>;
  if (!sub || !email || !role) {
    throw new Error("Payload de token incompleto");
  }

  return { sub, email, role };
}