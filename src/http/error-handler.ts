import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { ApiError } from "../errors";
import { logger } from "../config/logger";

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const requestId = req.id;
  const send = (status: number, code: string, message: string, details?: unknown) => {
    res.status(status).json({
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
        requestId,
      },
    });
  };

  if (err instanceof ZodError) {
    return send(
      422,
      "VALIDATION_ERROR",
      "Dados inválidos",
      err.issues.map((issue) => ({
        field: issue.path.join(".") || "(corpo)",
        message: issue.message,
      })),
    );
  }

  if (err instanceof ApiError) {
    return send(err.status, err.code, err.message, err.details);
  }

  const bruto = err as { type?: string };
  if (bruto?.type === "entity.parse.failed") {
    return send(400, "INVALID_JSON", "O corpo da requisição não é um JSON válido");
  }
  if (bruto?.type === "entity.too.large") {
    return send(413, "PAYLOAD_TOO_LARGE", "O corpo da requisição excede o limite permitido");
  }

  logger.error({ err, requestId }, "erro não tratado");
  return send(500, "INTERNAL_ERROR", "Erro interno do servidor");
};