const Attendance = require("../models/Attendance");

function getDayBounds(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  const start = new Date(d);
  start.setHours(0, 0, 0, 0);
  const end = new Date(d);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

function getMonthBounds(monthStr) {
  // monthStr format: "YYYY-MM"
  const now = new Date();
  const year = monthStr ? Number(monthStr.split("-")[0]) : now.getFullYear();
  const monthIndex = monthStr ? Number(monthStr.split("-")[1]) - 1 : now.getMonth();

  const start = new Date(year, monthIndex, 1, 0, 0, 0, 0);
  const end = new Date(year, monthIndex + 1, 0, 23, 59, 59, 999);
  return { start, end };
}

exports.checkIn = async (req, res) => {
  try {
    const { start, end } = getDayBounds();

    let record = await Attendance.findOne({
      user: req.user.id,
      date: { $gte: start, $lte: end },
    });

    if (!record) {
      record = new Attendance({
        user: req.user.id,
        date: new Date(),
        checkInTime: new Date().toISOString(),
        status: "Present",
      });
    } else if (record.checkInTime) {
      return res.status(400).json({ message: "Already checked in today" });
    } else {
      record.checkInTime = new Date().toISOString();
      record.status = record.status || "Present";
    }

    await record.save();
    return res.json({ message: "Checked in successfully", attendance: record });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.checkOut = async (req, res) => {
  try {
    const { start, end } = getDayBounds();

    const record = await Attendance.findOne({
      user: req.user.id,
      date: { $gte: start, $lte: end },
    });

    if (!record  || !record.checkInTime) {
      return res.status(400).json({ message: "No check-in found for today" });
    }
    if (record.checkOutTime) {
      return res.status(400).json({ message: "Already checked out today" });
    }

    record.checkOutTime = new Date().toISOString();
    await record.save();

    return res.json({ message: "Checked out successfully", attendance: record });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getMyMonth = async (req, res) => {
  try {
    const { start, end } = getMonthBounds(req.query.month);

    const records = await Attendance.find({
      user: req.user.id,
      date: { $gte: start, $lte: end },
    }).sort({ date: -1 });

    return res.json({ data: records });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.adminByDate = async (req, res) => {
  try {
    const { start, end } = getDayBounds(req.query.date);

    // Note: sorting by populated user fields doesn't work reliably with normal find().
    // Keep it simple: sort by date descending; UI can sort by employee name if needed.
    const records = await Attendance.find({
      date: { $gte: start, $lte: end },
    })
      .populate("user", "name email department role")
      .sort({ date: -1 });

    return res.json({ data: records });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.adminMonthlySummary = async (req, res) => {
  try {
    const { start, end } = getMonthBounds(req.query.month);

    const summary = await Attendance.aggregate([
      { $match: { date: { $gte: start, $lte: end } } },
      {
        $group: {
          _id: "$user",
          totalDays: { $sum: 1 },
          presentDays: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } },
          absentDays: { $sum: { $cond: [{ $eq: ["$status", "Absent"] }, 1, 0] } },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 0,
          userId: "$_id",
          totalDays: 1,
          presentDays: 1,
          absentDays: 1,
          user: {
            name: "$user.name",
            email: "$user.email",
            department: "$user.department",
            role: "$user.role",
          },
        },
      },
      { $sort: { "user.name": 1 } },
    ]);

    return res.json({ data: summary });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

