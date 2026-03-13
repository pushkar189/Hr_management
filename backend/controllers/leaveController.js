const Leave = require("../models/Leave");

exports.apply = async (req, res) => {
  try {
    const { reason, fromDate, toDate } = req.body;

    if (!reason) {
      return res.status(400).json({ message: "Reason is required" });
    }

    const leave = new Leave({
      user: req.user.id,
      reason,
      fromDate: fromDate ? new Date(fromDate) : undefined,
      toDate: toDate ? new Date(toDate) : undefined,
      status: "Pending",
    });

    await leave.save();
    return res.status(201).json({ message: "Leave applied successfully", leave });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.myLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ user: req.user.id }).sort({ appliedAt: -1 });
    return res.json({ data: leaves });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.pending = async (req, res) => {
  try {
    const pending = await Leave.find({ status: "Pending" })
      .populate("user", "name email department role")
      .sort({ appliedAt: -1 });

    return res.json({ data: pending });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.approve = async (req, res) => {
  return decide(req, res, "Approved");
};

exports.reject = async (req, res) => {
  return decide(req, res, "Rejected");
};

async function decide(req, res, newStatus) {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    if (leave.status !== "Pending") {
      return res.status(400).json({ message: `Leave already ${leave.status}` });
    }

    leave.status = newStatus;
    await leave.save();
    return res.json({ message: `Leave ${newStatus.toLowerCase()}`, leave });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

