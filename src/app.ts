import express from "express";
import helmet from "helmet";
import cors from "cors";
import { pinoHttp } from "pino-http";
import { env, corsOrigins } from "./config/env";
import { logger } from "./config/logger";
import { requestId } from "./http/request-id";
import { errorHandler } from "./http/error-handler";
import { apiRateLimit } from "./middlewares/rate-limit";
import { router } from "./routes";
import { NotFoundError } from "./errors";

export const app = express();

app.set("trust proxy", env.TRUST_PROXY);
app.disable("x-powered-by");

app.use(requestId);

app.use(
  pinoHttp({
    logger,
    genReqId: (req) => (req as express.Request).id,
    autoLogging: {
      ignore: (req) => req.url === "/api/v1/health",
    },
    customLogLevel: (_req, res, err) => {
      if (err || res.statusCode >= 500) return "error";
      if (res.statusCode >= 400) return "warn";
      return "info";
    },
  }),
);

app.use(helmet());
app.use(cors({ origin: corsOrigins.length > 0 ? corsOrigins : "*" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));

app.use("/api", apiRateLimit);
app.use("/api/v1", router);

app.use((req, _res, _next) => {
  throw new NotFoundError(
    `A rota ${req.method} ${req.originalUrl} não existe`,
    "ROUTE_NOT_FOUND",
  );
});

app.use(errorHandler);