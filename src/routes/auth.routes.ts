import { Router } from "express";
import { authService } from "../modules/auth/auth.service";
import { loginSchema, createUserSchema } from "../modules/users/users.schema";
import { requireAuth } from "../middlewares/auth";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const input = createUserSchema.parse(req.body);
  const resultado = await authService.register(input);
  res.status(201).json({ data: resultado });
});

authRouter.post("/login", async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const resultado = await authService.login(email, password);
  res.json({ data: resultado });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const user = await authService.me(req.user!.id);
  res.json({ data: user });
});