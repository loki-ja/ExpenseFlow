const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addBudget,
    getBudgets,
    updateBudget,
    deleteBudget
} = require("../controllers/budgetController");

// Add Budget
router.post("/", protect, addBudget);

// Get All Budgets
router.get("/", protect, getBudgets);

// Update Budget
router.put("/:id", protect, updateBudget);

// Delete Budget
router.delete("/:id", protect, deleteBudget);

module.exports = router;