const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addPayment,
    getPayments,
    updatePayment,
    markPaymentAsPaid,
    deletePayment
} = require("../controllers/paymentController");

// Add payment
router.post("/", protect, addPayment);

// Get all payments
router.get("/", protect, getPayments);

// Update payment
router.put("/:id", protect, updatePayment);

// Mark payment as paid
router.patch("/:id/pay", protect, markPaymentAsPaid);

// Delete payment
router.delete("/:id", protect, deletePayment);

module.exports = router;