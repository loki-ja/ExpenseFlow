const mongoose = require("mongoose");

const salaryHistorySchema = new mongoose.Schema(
    {
        amount: {
            type: Number,
            required: true,
            min: 0.01
        },

        paidDate: {
            type: Date,
            required: true
        },

        periodMonth: {
            type: Number,
            required: true,
            min: 1,
            max: 12
        },

        periodYear: {
            type: Number,
            required: true
        }
    },
    { timestamps: true }
);

const salarySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0.01
        },

        salaryType: {
            type: String,
            enum: ["fixed_date", "every_30_days"],
            required: true
        },

        salaryDay: {
            type: Number,
            min: 1,
            max: 31,
            default: null
        },

        firstPaymentDate: {
            type: Date,
            required: true
        },

        nextPaymentDate: {
            type: Date,
            required: true
        },

        paymentHistory: [salaryHistorySchema]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Salary", salarySchema);