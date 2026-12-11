import { prisma } from "../src/lib/prisma.js";

async function main() {
  const existing = await prisma.hotel.count();
  if (existing > 0) {
    console.log("Seed skipped: hotels already exist");
    return;
  }

  const hotel = await prisma.hotel.create({
    data: { name: "Demo Hotel", address: "Addis Ababa, Ethiopia" },
  });

  const standard = await prisma.roomType.create({
    data: { hotelId: hotel.id, name: "Standard", basePrice: "1500.00", capacity: 2 },
  });

  const deluxe = await prisma.roomType.create({
    data: { hotelId: hotel.id, name: "Deluxe", basePrice: "2500.00", capacity: 3 },
  });

  await prisma.room.createMany({
    data: [
      { hotelId: hotel.id, roomTypeId: standard.id, roomNumber: "101" },
      { hotelId: hotel.id, roomTypeId: standard.id, roomNumber: "102" },
      { hotelId: hotel.id, roomTypeId: deluxe.id, roomNumber: "201" },
    ],
  });

  console.log("Seeded 1 hotel, 2 room types, 3 rooms");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
