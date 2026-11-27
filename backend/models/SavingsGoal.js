const mongoose = require("mongoose");

const savingsGoalSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        targetAmount: {
            type: Number,
            required: true,
            min: 1
        },

        savedAmount: {
            type: Number,
            default: 0,
            min: 0
        },

        targetDate: {
            type: Date,
            default: null
        },

        description: {
            type: String,
            default: ""
        },

        contributions: [
            {
                amount: {
                    type: Number,
                    required: true
                },
                date: {
                    type: Date,
                    default: Date.now
                }
            }
        ]
    },
    { timestamps: true }
);

module.exports = mongoose.model("SavingsGoal", savingsGoalSchema);