const Transaction = require("../models/Transaction");

// ADD TRANSACTION
exports.addTransaction = async (req, res) => {
    try {
        const { amount, type, category, description, date } = req.body;

        // Validate amount
        if (amount == null || !type) {
            return res.status(400).json({
                message: "Please enter an amount and transaction type"
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                message: "Amount must be greater than zero"
            });
        }

        // Validate transaction type
        if (!["expense", "saving"].includes(type)) {
            return res.status(400).json({
                message: "Invalid transaction type"
            });
        }

        // Expense requires a category
        if (type === "expense" && !category?.trim()) {
            return res.status(400).json({
                message: "Please select an expense category"
            });
        }

        // Saving requires a description
        if (type === "saving" && !description?.trim()) {
            return res.status(400).json({
                message: "Please enter a saving description"
            });
        }

        const transaction = await Transaction.create({
            user: req.user.id,
            title: type === "expense" ? category.trim() : description.trim(),
            amount: Number(amount),
            type,
            category: type === "expense" ? category.trim() : "",
            description: description || "",
            date: date || new Date()
        });

        res.status(201).json({
            message: "Transaction added successfully",
            transaction
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET ALL TRANSACTIONS
exports.getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find({
            user: req.user.id
        }).sort({ date: -1 });

        res.json(transactions);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// DELETE TRANSACTION
exports.deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!transaction) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        res.json({
            message: "Transaction deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE TRANSACTION
exports.updateTransaction = async (req, res) => {
    try {
        const { amount, type, category, date, description } = req.body;

        const updates = {};

        if (amount !== undefined) {
            if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
                return res.status(400).json({
                    message: "Amount must be greater than zero"
                });
            }
            updates.amount = Number(amount);
        }

        if (type !== undefined) {
            if (!["income", "expense", "saving"].includes(type)) {
                return res.status(400).json({
                    message: "Invalid transaction type"
                });
            }
            updates.type = type;
        }

        if (category !== undefined) {
    updates.category = category?.trim() || "";
}

        if (description !== undefined) {
            updates.description = description.trim();
        }

        if (date !== undefined) {
            const parsedDate = new Date(date);

            if (isNaN(parsedDate.getTime())) {
                return res.status(400).json({
                    message: "Invalid date"
                });
            }

            updates.date = parsedDate;
        }

        const existing = await Transaction.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!existing) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        const finalType = updates.type || existing.type;
        const finalCategory = updates.category ?? existing.category;
        const finalDescription = updates.description ?? existing.description;

        if (finalType === "expense" && !finalCategory?.trim()) {
            return res.status(400).json({
                message: "Expense category is required"
            });
        }

        if (finalType === "saving" && !finalDescription?.trim()) {
            return res.status(400).json({
                message: "Saving description is required"
            });
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Please provide at least one field to update"
            });
        }

        if (finalType === "expense") {
            updates.title = finalCategory;
        } else if (finalType === "saving") {
            updates.title = finalDescription;
        }

        const transaction = await Transaction.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        res.json({
            message: "Transaction updated successfully",
            transaction
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};