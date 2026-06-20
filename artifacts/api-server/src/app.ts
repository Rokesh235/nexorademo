import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.SESSION_SECRET ?? "pulse-secret"));

// Simple in-memory session store keyed by signed cookie
const sessions: Record<string, Record<string, unknown>> = {};

app.use((req, _res, next) => {
  const sid = (req as any).signedCookies?.sid as string | undefined;
  if (sid && sessions[sid]) {
    (req as any).session = sessions[sid];
    (req as any).sessionId = sid;
  } else {
    (req as any).session = {};
    (req as any).sessionId = null;
  }
  next();
});

// Persist session after response
app.use((req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    const session = (req as any).session as Record<string, unknown>;
    let sid = (req as any).sessionId as string | null;
    if (Object.keys(session).length > 0) {
      if (!sid) {
        sid = Math.random().toString(36).slice(2) + Date.now().toString(36);
        (req as any).sessionId = sid;
      }
      sessions[sid] = session;
      res.cookie("sid", sid, {
        signed: true,
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        sameSite: "lax",
      });
    } else if (sid) {
      delete sessions[sid];
      res.clearCookie("sid");
    }
    return originalJson(body);
  };
  next();
});

app.use("/api", router);

export default app;
