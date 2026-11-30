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
        console.log("Database name:", mongoose.connection.name);
        console.log("Database host:", mongoose.connection.host);
console.log("Collection name:", User.collection.name);
console.log("Total users:", await User.countDocuments());
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
}



app.get("/", (req, res) => {
    res.send("Welcome to the User Management System");
});

app.get("/users", async (req, res) => {
    try {
        const users = await User.find();
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve users"
        });
    }
});

app.get("/users/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({
            message: "Failed to retrieve user"
        });
    }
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
app.put("/users/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const { name, email, role } = req.body || {};

        const updatedUser = await User.findByIdAndUpdate(
            id,
            { name: name, email: email, role: role },
            { returnDocument: "after", runValidators: true }
        );

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json(updatedUser);
    } catch (error) {
        res.status(400).json({
            message: "Failed to update user"
        });
    }
});
app.delete("/users/:id", async (req, res) => {
    try {
        const id = req.params.id;

        const deletedUser = await User.findByIdAndDelete(id);

        if (!deletedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to delete user"
        });
    }
});

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log("Server is running on port " + PORT);
    });
});