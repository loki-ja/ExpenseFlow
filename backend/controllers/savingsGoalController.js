const SavingsGoal = require("../models/SavingsGoal");

// CREATE SAVINGS GOAL
exports.addGoal = async (req, res) => {
    try {
        const { title, targetAmount, savedAmount, targetDate, description } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Goal title is required"
            });
        }

        if (!Number.isFinite(Number(targetAmount)) || Number(targetAmount) <= 0) {
            return res.status(400).json({
                message: "Target amount must be greater than zero"
            });
        }

        const initialSaved = Number(savedAmount || 0);

        if (!Number.isFinite(initialSaved) || initialSaved < 0) {
            return res.status(400).json({
                message: "Saved amount cannot be negative"
            });
        }

        if (initialSaved > Number(targetAmount)) {
            return res.status(400).json({
                message: "Saved amount cannot exceed target amount"
            });
        }

        const goal = await SavingsGoal.create({
            user: req.user.id,
            title: title.trim(),
            targetAmount: Number(targetAmount),
            savedAmount: initialSaved,
            targetDate: targetDate || null,
            description: description || "",
            contributions: initialSaved > 0
                ? [{ amount: initialSaved, date: new Date() }]
                : []
        });

        res.status(201).json({
            message: "Savings goal created successfully",
            goal
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// GET ALL SAVINGS GOALS
exports.getGoals = async (req, res) => {
    try {
        const goals = await SavingsGoal.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        res.json(goals);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// ADD MONEY TO A GOAL
exports.addContribution = async (req, res) => {
    try {
        const { amount } = req.body;

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                message: "Contribution must be greater than zero"
            });
        }

        const goal = await SavingsGoal.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!goal) {
            return res.status(404).json({
                message: "Savings goal not found"
            });
        }

        if (goal.savedAmount + Number(amount) > goal.targetAmount) {
            return res.status(400).json({
                message: "Contribution exceeds the remaining goal amount"
            });
        }

        goal.savedAmount += Number(amount);

        goal.contributions.push({
            amount: Number(amount),
            date: new Date()
        });

        await goal.save();

        res.json({
            message: "Money added to savings goal successfully",
            goal
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// UPDATE SAVINGS GOAL
exports.updateGoal = async (req, res) => {
    try {
        const { title, targetAmount, targetDate, description } = req.body;

        const goal = await SavingsGoal.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!goal) {
            return res.status(404).json({
                message: "Savings goal not found"
            });
        }

        if (title !== undefined) {
            if (!title.trim()) {
                return res.status(400).json({
                    message: "Goal title is required"
                });
            }

            goal.title = title.trim();
        }

        if (targetAmount !== undefined) {
            if (!Number.isFinite(Number(targetAmount)) ||
                Number(targetAmount) <= 0) {
                return res.status(400).json({
                    message: "Target amount must be greater than zero"
                });
            }

            if (Number(targetAmount) < goal.savedAmount) {
                return res.status(400).json({
                    message: "Target cannot be less than the amount already saved"
                });
            }

            goal.targetAmount = Number(targetAmount);
        }

        if (targetDate !== undefined) {
            goal.targetDate = targetDate || null;
        }

        if (description !== undefined) {
            goal.description = description;
        }

        await goal.save();

        res.json({
            message: "Savings goal updated successfully",
            goal
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// DELETE SAVINGS GOAL
exports.deleteGoal = async (req, res) => {
    try {
        const goal = await SavingsGoal.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!goal) {
            return res.status(404).json({
                message: "Savings goal not found"
            });
        }

        res.json({
            message: "Savings goal deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};