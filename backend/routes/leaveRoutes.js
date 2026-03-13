const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const requireAdmin = require("../middleware/requireAdmin");

const leaveController = require("../controllers/leaveController");

// Employee: apply for leave
// POST /api/leave/apply  body: { reason, fromDate, toDate }
router.post("/apply", auth, leaveController.apply);

// Employee: get my leave requests
// GET /api/leave/me
router.get("/me", auth, leaveController.myLeaves);

// Admin: get all pending leaves
// GET /api/leave/pending
router.get("/pending", auth, requireAdmin, leaveController.pending);

// Admin: approve leave
// POST /api/leave/:id/approve
router.post("/:id/approve", auth, requireAdmin, leaveController.approve);

// Admin: reject leave
// POST /api/leave/:id/reject
router.post("/:id/reject", auth, requireAdmin, leaveController.reject);

module.exports = router;

