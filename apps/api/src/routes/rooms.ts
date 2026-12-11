import { Router } from "express";
import { prisma } from "../lib/prisma.js";

export const roomsRouter = Router();

// "2026-12-20" -> Date at UTC midnight, or null if invalid (including "2026-02-30")
function parseDate(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10) === value ? date : null;
}

// All rooms of a hotel
roomsRouter.get("/:hotelId/rooms", async (req, res) => {
  const rooms = await prisma.room.findMany({
    where: { hotelId: req.params.hotelId },
    include: { roomType: true },
    orderBy: { roomNumber: "asc" },
  });
  res.json(rooms);
});

// Rooms free for the whole stay [checkIn, checkOut)
roomsRouter.get("/:hotelId/rooms/available", async (req, res) => {
  const { hotelId } = req.params;
  const checkIn = parseDate(req.query.checkIn);
  const checkOut = parseDate(req.query.checkOut);

  if (!checkIn || !checkOut) {
    res.status(400).json({ error: "checkIn and checkOut are required (format YYYY-MM-DD)" });
    return;
  }
  if (checkOut <= checkIn) {
    res.status(400).json({ error: "checkOut must be after checkIn" });
    return;
  }

  const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } });
  if (!hotel) {
    res.status(404).json({ error: "Hotel not found" });
    return;
  }

  const rooms = await prisma.room.findMany({
    where: {
      hotelId,
      status: { not: "MAINTENANCE" },
      reservations: {
        none: {
          status: { in: ["CONFIRMED", "CHECKED_IN"] },
          checkIn: { lt: checkOut },
          checkOut: { gt: checkIn },
        },
      },
    },
    include: { roomType: true },
    orderBy: { roomNumber: "asc" },
  });

  res.json({ hotelId, checkIn: req.query.checkIn, checkOut: req.query.checkOut, count: rooms.length, rooms });
});