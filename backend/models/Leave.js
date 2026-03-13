const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    reason: {
        type: String,
        required: true
    },

    fromDate: {
        type: Date
    },

    toDate: {
        type: Date
    },

    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending"
    },

    appliedAt: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model("Leave", leaveSchema);