const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const User = require("./models/User");
const authenticate = require("./middleware/auth");
const app = express();
const PORT = 3000;

app.use(express.json());
app.use("/users", authenticate);
function handleError(error, res) {
    if (error.name === "ValidationError") {
        return res.status(400).json({
            message: error.message
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            message: "Email already exists"
        });
    }

    return res.status(500).json({
        message: "Internal server error"
    });
}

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
    return handleError(error, res);
}
});

app.get("/users/:id", async (req, res) => {
    try {
        const id = req.params.id;
        if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
        message: "Invalid user ID"
    });
}
        
        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json(user);
    } catch (error) {
    return handleError(error, res);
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
    return handleError(error, res);
}
});
app.put("/users/:id", async (req, res) => {
    try {
        const id = req.params.id;
        if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
        message: "Invalid user ID"
    });
}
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
    return handleError(error, res);
}
});
app.delete("/users/:id", async (req, res) => {
    try {
        const id = req.params.id;
        if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
        message: "Invalid user ID"
    });
}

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
    return handleError(error, res);
}
});

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log("Server is running on port " + PORT);
    });
});