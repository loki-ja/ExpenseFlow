const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addSalary,
    getSalary,
    updateSalary,
    recordSalaryPayment
} = require("../controllers/salaryController");

// Add salary settings
router.post("/", protect, addSalary);

// Get salary settings
router.get("/", protect, getSalary);

// Update salary settings
router.put("/", protect, updateSalary);

// Record salary payment
router.post("/record-payment", protect, recordSalaryPayment);

module.exports = router;