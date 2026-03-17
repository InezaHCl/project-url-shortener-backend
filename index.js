import express from "express";

const app = express();
const PORT = process.env.PORT ?? 8000;

app.get("/", (req, res) => {
  return res.json({ status: "The server is up and running..." });
});

app.listen(PORT, () => console.log(`The Server is running at port ${PORT}`));
