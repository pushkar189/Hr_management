const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const requireAdmin = require("../middleware/requireAdmin");

const attendanceController = require("../controllers/attendanceController");

// Employee: Check-in (creates/updates today's record)
router.post("/check-in", auth, attendanceController.checkIn);

// Employee: Check-out (updates today's record)
router.post("/check-out", auth, attendanceController.checkOut);

// Employee: Get my attendance for a month
// GET /api/attendance/me?month=YYYY-MM
router.get("/me", auth, attendanceController.getMyMonth);

// Admin: Get attendance for a specific date (default today)
// GET /api/attendance/admin?date=YYYY-MM-DD
router.get("/admin", auth, requireAdmin, attendanceController.adminByDate);

// Admin: Monthly summary per employee
// GET /api/attendance/admin/summary?month=YYYY-MM
router.get("/admin/summary", auth, requireAdmin, attendanceController.adminMonthlySummary);

module.exports = router;

