import { Hono } from "hono";
import { cors } from "hono/cors";
import routes from "./routes/router";

const app = new Hono();

app.use(
  "*",
  cors({
    origin: process.env.FRONTEND_URL!, // frontend origin
    allowMethods: ["GET", "POST", "OPTIONS", "PATCH"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true, // important for cookies/auth
  })
);

app.route("/", routes);

export default app;
