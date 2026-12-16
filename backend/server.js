require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const Room = require("./models/Room");
const Booking = require("./models/Booking");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get("/api/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1;

    res.status(connected ? 200 : 503).json({
        status: connected ? "success" : "unavailable",
        message: "Hotel Booking API",
        database: connected ? "connected" : "disconnected"
    });
});

// Room API routes

// GET all rooms with optional filtering
app.get("/api/rooms", async (req, res) => {
    try {
        const filter = {};

        if (req.query.category !== undefined) {
            if (
                typeof req.query.category !== "string" ||
                !["single", "double", "deluxe", "suite"]
                    .includes(req.query.category.toLowerCase())
            ) {
                return res.status(400).json({
                    message: "Invalid room category."
                });
            }

            filter.category = req.query.category.toLowerCase();
        }

        if (req.query.available !== undefined) {
            if (!["true", "false"].includes(req.query.available)) {
                return res.status(400).json({
                    message: "Available must be true or false."
                });
            }

            filter.available = req.query.available === "true";
        }

        if (req.query.featured !== undefined) {
            if (!["true", "false"].includes(req.query.featured)) {
                return res.status(400).json({
                    message: "Featured must be true or false."
                });
            }

            filter.featured = req.query.featured === "true";
        }

        const rooms = await Room.find(filter);

        res.status(200).json(rooms);

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve rooms."
        });
    }
});
// GET a single room by ID
app.get("/api/rooms/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid room ID."
            });
        }

        const room = await Room.findById(id);

        if (!room) {
            return res.status(404).json({
                message: "Room not found."
            });
        }

        res.status(200).json(room);

    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve room."
        });
    }
});
// POST a new room
app.post("/api/rooms", async (req, res) => {
    try {
        const {
            name,
            category,
            description,
            price,
            capacity,
            size,
            image,
            amenities,
            available,
            featured
        } = req.body || {};

        if (!["single", "double", "deluxe", "suite"].includes(category)) {
            return res.status(400).json({
                message: "Invalid room category."
            });
        }

        const room = await Room.create({
            name,
            category,
            description,
            price,
            capacity,
            size,
            image,
            amenities,
            available,
            featured
        });

        res.status(201).json(room);

    } catch (error) {
        if (error.name === "ValidationError" ||
            error.name === "CastError") {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: "Failed to create room."
        });
    }
});
// Update an existing room
app.put("/api/rooms/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid room ID."
            });
        }

        const allowedCategories = [
            "single", "double", "deluxe", "suite"
        ];

        if (
            req.body.category !== undefined &&
            !allowedCategories.includes(req.body.category)
        ) {
            return res.status(400).json({
                message: "Invalid room category."
            });
        }

        const allowedFields = [
            "name", "category", "description", "price",
            "capacity", "size", "image", "amenities",
            "available", "featured"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided."
            });
        }

        const room = await Room.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        );

        if (!room) {
            return res.status(404).json({
                message: "Room not found."
            });
        }

        res.status(200).json(room);

    } catch (error) {
        if (error.name === "ValidationError" ||
            error.name === "CastError") {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: "Internal server error."
        });
    }
});
// Delete an existing room
app.delete("/api/rooms/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid room ID."
            });
        }

        const room = await Room.findByIdAndDelete(
            req.params.id
        );

        if (!room) {
            return res.status(404).json({
                message: "Room not found."
            });
        }

        res.status(200).json({
            message: "Room deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            message: "Internal server error."
        });
    }
});
// GET all bookings
app.get("/api/bookings", async (req, res) => {
    try {
        const bookings = await Booking.find();
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve bookings."
        });
    }
});
// POST a new booking
app.post("/api/bookings", async (req, res) => {
    try {
        const {
            roomId,
            guestName,
            email,
            phone,
            checkIn,
            checkOut,
            guests
        } = req.body || {};

        // Validate required fields
        if (!roomId || !guestName || !email || !phone ||
            !checkIn || !checkOut || !guests) {
            return res.status(400).json({
                message: "All booking fields are required."
            });
        }

        // Validate room ID
        if (!mongoose.isValidObjectId(roomId)) {
            return res.status(400).json({
                message: "Invalid room ID."
            });
        }

        // Find the selected room
        const room = await Room.findById(roomId);

        if (!room) {
            return res.status(404).json({
                message: "Room not found."
            });
        }

        // Check room availability
        if (!room.available) {
            return res.status(400).json({
                message: "Room is not available."
            });
        }

        // Validate guest count
        const guestCount = Number(guests);

        if (!Number.isInteger(guestCount) ||
            guestCount < 1 ||
            guestCount > room.capacity) {
            return res.status(400).json({
                message: "Invalid guest count for this room."
            });
        }

        // Validate booking dates
        const start = new Date(checkIn);
        const end = new Date(checkOut);

        if (isNaN(start.getTime()) ||
            isNaN(end.getTime()) ||
            end <= start) {
            return res.status(400).json({
                message: "Invalid booking dates."
            });
        }

        // Calculate total price on the server
        const nights = Math.ceil(
            (end - start) / (1000 * 60 * 60 * 24)
        );

        const totalPrice = nights * room.price;

        // Create and save booking
        const booking = await Booking.create({
            roomId,
            guestName,
            email,
            phone,
            checkIn: start,
            checkOut: end,
            guests: guestCount,
            totalPrice,
            status: "confirmed"
        });

        res.status(201).json(booking);

    } catch (error) {
        if (error.name === "ValidationError" ||
            error.name === "CastError") {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: "Failed to create booking."
        });
    }
});

// Serve the existing frontend files
app.use(express.static(path.join(__dirname, "../frontend")));

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found."
    });
});

// Handle application errors
app.use((err, req, res, next) => {
    console.error(err.message);

    res.status(err.status === 400 ? 400 : 500).json({
        message: err.status === 400
            ? "Invalid request data."
            : "Internal server error."
    });
});

// Connect to MongoDB and start the server
async function startServer() {
    try {
        await mongoose.connect(
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/hotel_booking"
);

        console.log("MongoDB connected successfully.");

        const server = app.listen(PORT, "127.0.0.1", () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

        server.on("error", async (error) => {
            console.error("Server error:", error.message);
            await mongoose.disconnect();
            process.exitCode = 1;
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        await mongoose.disconnect();
        process.exitCode = 1;
    }
}

startServer();

