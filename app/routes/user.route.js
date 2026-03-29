const express = require("express");
const router = express.Router();

const UserService = require("../services/user.service");
const MongoDB = require("../utils/mongodb.util");
const bcrypt = require("bcrypt");

const passport = require("passport");
require("../auth/google.auth");

// POST /api/users/register
router.post("/register", async (req, res) => {
    const userService = new UserService(MongoDB.client);
    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({ message: "Missing fields" });
        }

        // Kiểm tra email đã tồn tại chưa
        const existingUser = await userService.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({ message: "Email already exists" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 6);

        // Tạo user
        await userService.create({ username, email, password: hashedPassword });

        return res.status(201).json({ message: "User registered successfully" });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
});

// POST /api/users/login
router.post("/login", async (req, res) => {
    const userService = new UserService(MongoDB.client);
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Missing fields" });
        }

        const user = await userService.findByEmail(email);
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        return res.status(200).json({
            message: "Login successful",
            userId: user._id
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
});

// GOOGLE LOGIN
router.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/login" }),
  (req, res) => {
    res.redirect("http://localhost:5173/");
  }
);

module.exports = router;