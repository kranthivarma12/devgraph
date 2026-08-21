/**
 * DevGraph - Express + Vite Full-Stack Server
 *
 * Responsibilities:
 * - Load environment configuration
 * - Start Express
 * - Configure security middleware
 * - Initialize CognoDB
 * - Mount API routes
 * - Serve the React/Vite application
 */

import express from "express";
import path from "path";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import { apiRouter } from "./server/routes/api.js";
import {
  initCognoDB,
  closeCognoDB,
} from "./server/db/cognodb.js";

dotenv.config();

const app = express();

const PORT = Number(process.env.PORT || 3000);

/*
 * Frontend origins allowed to call the API.
 *
 * During local development we allow both:
 * - http://localhost:3000
 * - http://localhost:5173
 *
 * The application itself is currently served from port 3000,
 * while Vite development can also use port 5173.
 */
const configuredOrigins = (
  process.env.FRONTEND_URL ||
  ""
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    ...configuredOrigins,
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
  ])
);

/* -------------------------------------------------------------------------- */
/* Security                                                                   */
/* -------------------------------------------------------------------------- */

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

/*
 * CORS configuration.
 *
 * Same-origin requests from localhost:3000 are allowed.
 * Requests without an Origin header are also allowed because they commonly
 * come from tools such as PowerShell, curl, health checks, and server-side
 * requests.
 */
app.use(
  cors({
    origin: (
      origin,
      callback
    ) => {
      // Allow requests without an Origin header.
      if (!origin) {
        callback(null, true);
        return;
      }

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      console.warn(
        `[DevGraph CORS] Blocked origin: ${origin}`
      );

      callback(
        new Error(
          `CORS origin not allowed: ${origin}`
        )
      );
    },
    credentials: true,
  })
);

/* -------------------------------------------------------------------------- */
/* Request parsing                                                            */
/* -------------------------------------------------------------------------- */

app.use(
  express.json({
    limit: "2mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "2mb",
  })
);

/* -------------------------------------------------------------------------- */
/* API                                                                        */
/* -------------------------------------------------------------------------- */

app.use("/api", apiRouter);

/* -------------------------------------------------------------------------- */
/* Start server                                                               */
/* -------------------------------------------------------------------------- */

async function startServer(): Promise<void> {
  console.log("");
  console.log("==========================================");
  console.log(" DevGraph Server");
  console.log("==========================================");
  console.log(
    ` Environment : ${
      process.env.NODE_ENV || "development"
    }`
  );
  console.log(` Port        : ${PORT}`);
  console.log(
    ` CORS        : ${allowedOrigins.join(", ")}`
  );
  console.log("==========================================");
  console.log("");

  /*
   * Initialize CognoDB before accepting requests.
   */
  const databaseConnected =
    await initCognoDB();

  if (databaseConnected) {
    console.log(
      "[DevGraph] CognoDB connection: CONNECTED"
    );
  } else {
    console.warn(
      "[DevGraph] CognoDB connection: UNAVAILABLE"
    );

    console.warn(
      "[DevGraph] Check your .env database configuration."
    );
  }

 
  if (
    process.env.NODE_ENV !== "production"
  ) {
    const {
      createServer: createViteServer,
    } = await import("vite");

    const vite =
      await createViteServer({
        server: {
          middlewareMode: true,
        },
        appType: "spa",
      });

    app.use(vite.middlewares);

    console.log(
      "[DevGraph] Vite development middleware enabled."
    );
  } else {
    const distPath = path.join(
      process.cwd(),
      "dist"
    );

    app.use(
      express.static(distPath)
    );

    app.get("*", (_req, res) => {
      res.sendFile(
        path.join(
          distPath,
          "index.html"
        )
      );
    });

    console.log(
      "[DevGraph] Production static files enabled."
    );
  }

  const server = app.listen(
    PORT,
    "0.0.0.0",
    () => {
      console.log("");
      console.log(
        `[DevGraph] Server running on http://localhost:${PORT}`
      );

      console.log(
        `[DevGraph] Health check: http://localhost:${PORT}/api/health`
      );

      console.log("");
    }
  );
 
  const shutdown = async (
    signal: string
  ): Promise<void> => {
    console.log(
      `\n[DevGraph] ${signal} received. Shutting down...`
    );

    server.close(async () => {
      try {
        await closeCognoDB();
      } catch (error) {
        console.error(
          "[DevGraph] Error closing CognoDB:",
          error
        );
      }

      console.log(
        "[DevGraph] Server stopped."
      );

      process.exit(0);
    });
  };

  process.on(
    "SIGINT",
    () => {
      void shutdown("SIGINT");
    }
  );

  process.on(
    "SIGTERM",
    () => {
      void shutdown("SIGTERM");
    }
  );
}

void startServer().catch(
  (error: unknown) => {
    console.error(
      "[DevGraph] Failed to start server:",
      error
    );

    process.exit(1);
  }
);