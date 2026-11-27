const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addGoal,
    getGoals,
    addContribution,
    updateGoal,
    deleteGoal
} = require("../controllers/savingsGoalController");

// Create savings goal
router.post("/", protect, addGoal);

// Get all savings goals
router.get("/", protect, getGoals);

// Add money to a goal
router.post("/:id/contribute", protect, addContribution);

// Update savings goal
router.put("/:id", protect, updateGoal);

// Delete savings goal
router.delete("/:id", protect, deleteGoal);

module.exports = router;
