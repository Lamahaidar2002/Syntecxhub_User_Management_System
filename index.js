const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const User = require("./models/User");
const app = express();
const PORT = 3000;

app.use(express.json());

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
}



app.get("/", (req, res) => {
    res.send("Welcome to the User Management System");
});

app.get("/users", (req, res) => {
    res.json(users);
}); 

app.get("/users/:id", (req, res) => {
    const id = Number(req.params.id);
    const user = users.find((user) => user.id === id);

    if (!user) {
    return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
});

app.post("/users", async (req, res) => {
    try {
        const { name, email, role } = req.body || {};

        const newUser = await User.create({
            name: name,
            email: email,
            role: role
        });

        res.status(201).json(newUser);
    } catch (error) {
        res.status(400).json({
            message: "Failed to create user"
        });
    }
});

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log("Server is running on port " + PORT);
    });
});