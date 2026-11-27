const mongoose = require("mongoose");

const paymentHistorySchema = new mongoose.Schema(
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

const paymentSchema = new mongoose.Schema(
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

        amount: {
            type: Number,
            required: true,
            min: 0.01
        },

        dueDate: {
            type: Date,
            required: true
        },

        duration: {
            type: Number,
            required: true,
            min: 1,
            max: 12
        },

        status: {
            type: String,
            enum: ["pending", "paid", "completed"],
            default: "pending"
        },

        paymentHistory: [paymentHistorySchema]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Payment", paymentSchema);