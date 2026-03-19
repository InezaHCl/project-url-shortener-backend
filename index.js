import "dotenv/config";

import express from "express";

import userRouter from "./routes/user.routes.js";
import urlRouter from "./routes/url.routes.js";
import { authenticationMiddleware } from "./middlewares/auth.middlewares.js";

const app = express();
const PORT = process.env.PORT ?? 8000;

// Middlewares
app.use(express.json());
app.use(authenticationMiddleware);

app.get("/", (req, res) => {
  return res.json({ status: "The server is up and running..." });
});

app.use(urlRouter);
app.use("/user", userRouter);

app.listen(PORT, () => console.log(`The Server is running at port ${PORT}`));
