export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class BadRequestError extends ApiError {
  constructor(message = "Requisição inválida", code = "BAD_REQUEST", details?: unknown) {
    super(400, code, message, details);
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message = "Não autenticado", code = "UNAUTHORIZED") {
    super(401, code, message);
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = "Acesso negado", code = "FORBIDDEN") {
    super(403, code, message);
  }
}

export class NotFoundError extends ApiError {
  constructor(message = "Recurso não encontrado", code = "NOT_FOUND") {
    super(404, code, message);
  }
}

export class ConflictError extends ApiError {
  constructor(message = "Conflito de dados", code = "CONFLICT") {
    super(409, code, message);
  }
}