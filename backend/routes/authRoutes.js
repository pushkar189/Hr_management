const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const requireAdmin = require("../middleware/requireAdmin");

const authController = require("../controllers/authController");

router.post("/register", authController.register);


router.post("/login", authController.login);

// GET CURRENT LOGGED-IN USER (Protected)
router.get("/me", auth, authController.me);

// ADMIN: create an employee user
// POST /api/auth/create-employee  (Admin only)
// body: { name, email, password, department, role? }
router.post("/create-employee", auth, requireAdmin, authController.createEmployee);

module.exports = router;