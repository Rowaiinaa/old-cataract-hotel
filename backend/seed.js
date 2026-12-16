require("dotenv").config();

const mongoose = require("mongoose");
const Room = require("./models/Room");
const rooms = require("./data");

async function seedDatabase() {
    try {
        // Connect to MongoDB
        await mongoose.connect(
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/hotel_booking"
);
        console.log("MongoDB connected successfully.");

        let inserted = 0;
        let skipped = 0;

        // Insert rooms that do not already exist
        for (const room of rooms) {
            const existingRoom = await Room.findOne({
                name: room.name
            });

            if (existingRoom) {
                skipped++;
            } else {
                await Room.create(room);
                inserted++;
            }
        }

        // Verify stored records
        const totalRooms = await Room.countDocuments();
        const featuredRooms = await Room.countDocuments({
            featured: true
        });

        console.log("Database seeding completed successfully.");
        console.log("Rooms inserted:", inserted);
        console.log("Existing rooms skipped:", skipped);
        console.log("Total rooms in database:", totalRooms);
        console.log("Featured rooms:", featuredRooms);

    } catch (error) {
        console.error("Database seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
    }
}

seedDatabase();