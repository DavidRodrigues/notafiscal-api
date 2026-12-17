import { Router } from "express";
import { usersService } from "../modules/users/users.service";
import {
  createUserSchema,
  idParamSchema,
  listUsersQuerySchema,
  updateUserSchema,
} from "../modules/users/users.schema";
import { assertSelfOrAdmin, requireAuth, requireRole } from "../middlewares/auth";

// import { ForbiddenError } from "../errors";

export const usersRouter = Router();

usersRouter.use(requireAuth);

usersRouter.get("/", requireRole("admin"), async (req, res) => {
  const params = listUsersQuerySchema.parse(req.query);
  const resultado = await usersService.list(params);
  res.json(resultado);
});

usersRouter.post("/", requireRole("admin"), async (req, res) => {
  const input = createUserSchema.parse(req.body);
  const user = await usersService.create(input);
  res.status(201).location(`/api/v1/users/${user.id}`).json({ data: user });
});

usersRouter.get("/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  assertSelfOrAdmin(req, id);
  const user = await usersService.getById(id);
  res.json({ data: user });
});

usersRouter.patch("/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const input = updateUserSchema.parse(req.body);

  const alvoAdmin = req.user!.role === "admin";
  assertSelfOrAdmin(req, id);

  if (!alvoAdmin && input.role !== undefined) {
    const { ForbiddenError } = await import("../errors");
    throw new ForbiddenError("Só um administrador altera o perfil de acesso", "INSUFFICIENT_ROLE");
  }

  const user = await usersService.update(id, input);
  res.json({ data: user });
});

usersRouter.delete("/:id", requireRole("admin"), async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await usersService.remove(id);
  res.status(204).send();
});