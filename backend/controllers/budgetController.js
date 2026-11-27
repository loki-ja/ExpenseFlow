const Budget = require("../models/Budget");

// ADD BUDGET
exports.addBudget = async (req, res) => {
    try {
        const { category, amount, month, year } = req.body;

        if (
    !category ||
    amount === undefined ||
    amount === null ||
    amount === "" ||
    month === undefined ||
    month === null ||
    year === undefined ||
    year === null
) {
    return res.status(400).json({
        message: "Please fill all required fields"
    });
}

       if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return res.status(400).json({
        message: "Budget amount must be a valid number greater than zero"
    });
}
        const budget = await Budget.create({
            user: req.user.id,
            category,
            amount,
            month,
            year
        });

        res.status(201).json({
            message: "Budget added successfully",
            budget
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET ALL BUDGETS
exports.getBudgets = async (req, res) => {
    try {
        const budgets = await Budget.find({
            user: req.user.id
        }).sort({ year: -1, month: -1 });

        res.json(budgets);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE BUDGET
exports.updateBudget = async (req, res) => {
    try {
        const { category, amount, month, year } = req.body;

        const budget = await Budget.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            {
                category,
                amount,
                month,
                year
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!budget) {
            return res.status(404).json({
                message: "Budget not found"
            });
        }

        res.json({
            message: "Budget updated successfully",
            budget
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// DELETE BUDGET
exports.deleteBudget = async (req, res) => {
    try {
        const budget = await Budget.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!budget) {
            return res.status(404).json({
                message: "Budget not found"
            });
        }

        res.json({
            message: "Budget deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};