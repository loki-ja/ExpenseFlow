const Payment = require("../models/Payment");
const Transaction = require("../models/Transaction");

// Calculate the next monthly due date
const calculateNextDueDate = (currentDate) => {
    const date = new Date(currentDate);
    const originalDay = date.getDate();

    const nextDate = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        1
    );

    const lastDay = new Date(
        nextDate.getFullYear(),
        nextDate.getMonth() + 1,
        0
    ).getDate();

    nextDate.setDate(Math.min(originalDay, lastDay));

    return nextDate;
};


// ADD PAYMENT
exports.addPayment = async (req, res) => {
    try {
        const { title, amount, dueDate, duration } = req.body;

        if (!title || amount === undefined || !dueDate || duration === undefined) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                message: "Amount must be greater than zero"
            });
        }

        if (!Number.isInteger(Number(duration)) ||
            Number(duration) < 1 ||
            Number(duration) > 12) {
            return res.status(400).json({
                message: "Duration must be between 1 and 12 months"
            });
        }

        const parsedDate = new Date(dueDate);

        if (isNaN(parsedDate.getTime())) {
            return res.status(400).json({
                message: "Invalid due date"
            });
        }

        const payment = await Payment.create({
            user: req.user.id,
            title: title.trim(),
            amount: Number(amount),
            dueDate: parsedDate,
            duration: Number(duration),
            status: "pending",
            paymentHistory: []
        });

        res.status(201).json({
            message: "Payment added successfully",
            payment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET ALL PAYMENTS
exports.getPayments = async (req, res) => {
    try {
        const payments = await Payment.find({
            user: req.user.id
        }).sort({ dueDate: 1 });

        res.json(payments);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// UPDATE PAYMENT
exports.updatePayment = async (req, res) => {
    try {
        const { title, amount, dueDate, duration } = req.body;

        const payment = await Payment.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!payment) {
            return res.status(404).json({
                message: "Payment not found"
            });
        }

        if (title !== undefined) {
            if (!title.trim()) {
                return res.status(400).json({
                    message: "Payment title is required"
                });
            }

            payment.title = title.trim();
        }

        if (amount !== undefined) {
            if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
                return res.status(400).json({
                    message: "Amount must be greater than zero"
                });
            }

            payment.amount = Number(amount);
        }

        if (dueDate !== undefined) {
            const parsedDate = new Date(dueDate);

            if (isNaN(parsedDate.getTime())) {
                return res.status(400).json({
                    message: "Invalid due date"
                });
            }

            payment.dueDate = parsedDate;
        }

        if (duration !== undefined) {
            if (
                !Number.isInteger(Number(duration)) ||
                Number(duration) < 1 ||
                Number(duration) > 12
            ) {
                return res.status(400).json({
                    message: "Duration must be between 1 and 12 months"
                });
            }

            if (Number(duration) < payment.paymentHistory.length) {
                return res.status(400).json({
                    message: "Duration cannot be less than payments already completed"
                });
            }

            payment.duration = Number(duration);
        }

        if (payment.paymentHistory.length < payment.duration) {
            payment.status = "pending";
        }

        await payment.save();

        res.json({
            message: "Payment updated successfully",
            payment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// MARK PAYMENT AS PAID
exports.markPaymentAsPaid = async (req, res) => {
    const session = await Payment.startSession();

    try {
        session.startTransaction();

        const payment = await Payment.findOne({
            _id: req.params.id,
            user: req.user.id
        }).session(session);

        if (!payment) {
            await session.abortTransaction();

            return res.status(404).json({
                message: "Payment not found"
            });
        }

        if (payment.status === "completed") {
            await session.abortTransaction();

            return res.status(400).json({
                message: "This payment schedule is already completed"
            });
        }

        const paidDate = req.body.paidDate
            ? new Date(req.body.paidDate)
            : new Date();

        if (isNaN(paidDate.getTime())) {
            await session.abortTransaction();

            return res.status(400).json({
                message: "Invalid payment date"
            });
        }

        // Save payment history
        payment.paymentHistory.push({
            amount: payment.amount,
            paidDate,
            periodMonth: paidDate.getMonth() + 1,
            periodYear: paidDate.getFullYear()
        });

        // Create an expense transaction
        await Transaction.create(
            [{
                user: req.user.id,
                title: payment.title,
                amount: payment.amount,
                type: "expense",
                category: "Utilities",
                description: "Scheduled payment",
                date: paidDate
            }],
            { session }
        );

        // Check remaining installments
        if (payment.paymentHistory.length >= payment.duration) {
            payment.status = "completed";
        } else {
            payment.status = "pending";
            payment.dueDate = calculateNextDueDate(payment.dueDate);
        }

        await payment.save({ session });

        await session.commitTransaction();

        res.json({
            message: payment.status === "completed"
                ? "Payment completed successfully"
                : "Payment recorded successfully. Next due date updated.",
            payment
        });

    } catch (error) {
        await session.abortTransaction();

        res.status(500).json({
            message: error.message
        });

    } finally {
        await session.endSession();
    }
};


// DELETE PAYMENT
exports.deletePayment = async (req, res) => {
    try {
        const payment = await Payment.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!payment) {
            return res.status(404).json({
                message: "Payment not found"
            });
        }

        res.json({
            message: "Payment deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};