import "dotenv/config";
import express from "express";
import { prisma } from "./lib/prisma.js";
import { roomsRouter } from "./routes/rooms.js";

const app = express();
app.use(express.json());

app.get("/health", async (_req, res) => {
  try {
    const hotelCount = await prisma.hotel.count();
    res.json({ status: "ok", database: "connected", hotelCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", database: "unreachable" });
  }
});

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});

app.get("/hotels", async (_req, res) => {
  res.json(await prisma.hotel.findMany());
});

app.use("/hotels", roomsRouter);