const Salary = require("../models/Salary");
const Transaction = require("../models/Transaction");

// Get the next fixed monthly salary date
const getNextFixedSalaryDate = (salaryDay, fromDate = new Date()) => {
    const today = new Date(fromDate);

    let year = today.getFullYear();
    let month = today.getMonth();

    // If this month's salary day has already passed, move to next month
    if (today.getDate() > salaryDay) {
        month += 1;
    }

    const lastDay = new Date(year, month + 1, 0).getDate();

    return new Date(
        year,
        month,
        Math.min(salaryDay, lastDay)
    );
};


// Calculate the next salary payment date
const calculateNextPaymentDate = (salaryType, paidDate, salaryDay) => {
    const nextDate = new Date(paidDate);

    if (salaryType === "every_30_days") {
        nextDate.setDate(nextDate.getDate() + 30);
        return nextDate;
    }

    const nextMonth = new Date(
        nextDate.getFullYear(),
        nextDate.getMonth() + 1,
        1
    );

    const lastDay = new Date(
        nextMonth.getFullYear(),
        nextMonth.getMonth() + 1,
        0
    ).getDate();

    nextMonth.setDate(Math.min(salaryDay, lastDay));

    return nextMonth;
};


// ADD SALARY SETTINGS
exports.addSalary = async (req, res) => {
    try {
        const {
            amount,
            salaryType,
            salaryDay,
            firstPaymentDate
        } = req.body;

        if (amount === undefined || !salaryType) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                message: "Salary must be greater than zero"
            });
        }

        if (!["fixed_date", "every_30_days"].includes(salaryType)) {
            return res.status(400).json({
                message: "Invalid salary type"
            });
        }

        let startDate;

        if (salaryType === "fixed_date") {
            if (
                !Number.isInteger(Number(salaryDay)) ||
                Number(salaryDay) < 1 ||
                Number(salaryDay) > 31
            ) {
                return res.status(400).json({
                    message: "Salary day must be between 1 and 31"
                });
            }

            startDate = getNextFixedSalaryDate(Number(salaryDay));
        } else {
            if (!firstPaymentDate) {
                return res.status(400).json({
                    message: "Please select a starting payment date"
                });
            }

            startDate = new Date(firstPaymentDate);

            if (isNaN(startDate.getTime())) {
                return res.status(400).json({
                    message: "Invalid starting payment date"
                });
            }
        }

        const existingSalary = await Salary.findOne({
            user: req.user.id
        });

        if (existingSalary) {
            return res.status(400).json({
                message: "Salary settings already exist. Please update them."
            });
        }

        const salary = await Salary.create({
            user: req.user.id,
            amount: Number(amount),
            salaryType,
            salaryDay: salaryType === "fixed_date"
                ? Number(salaryDay)
                : null,
            firstPaymentDate: startDate,
            nextPaymentDate: startDate,
            paymentHistory: []
        });

        res.status(201).json({
            message: "Salary settings added successfully",
            salary
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET SALARY SETTINGS
exports.getSalary = async (req, res) => {
    try {
        const salary = await Salary.findOne({
            user: req.user.id
        });

        res.json(salary);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// UPDATE SALARY SETTINGS
exports.updateSalary = async (req, res) => {
    try {
        const {
            amount,
            salaryType,
            salaryDay,
            firstPaymentDate
        } = req.body;

        const salary = await Salary.findOne({
            user: req.user.id
        });

        if (!salary) {
            return res.status(404).json({
                message: "Salary settings not found"
            });
        }

        if (amount !== undefined) {
            if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
                return res.status(400).json({
                    message: "Salary must be greater than zero"
                });
            }

            salary.amount = Number(amount);
        }

        const previousType = salary.salaryType;
        const previousDay = salary.salaryDay;
        const previousStartDate = salary.firstPaymentDate?.getTime();

        if (salaryType !== undefined) {
            if (!["fixed_date", "every_30_days"].includes(salaryType)) {
                return res.status(400).json({
                    message: "Invalid salary type"
                });
            }

            salary.salaryType = salaryType;
        }

        if (salary.salaryType === "fixed_date") {
            if (
                !Number.isInteger(Number(salaryDay)) ||
                Number(salaryDay) < 1 ||
                Number(salaryDay) > 31
            ) {
                return res.status(400).json({
                    message: "Salary day must be between 1 and 31"
                });
            }

            salary.salaryDay = Number(salaryDay);

            const scheduleChanged =
                previousType !== "fixed_date" ||
                previousDay !== salary.salaryDay;

            if (scheduleChanged) {
                const nextDate = getNextFixedSalaryDate(salary.salaryDay);

                salary.firstPaymentDate = nextDate;
                salary.nextPaymentDate = nextDate;
            }

        } else {
            salary.salaryDay = null;

            if (!firstPaymentDate) {
                return res.status(400).json({
                    message: "Please select a starting payment date"
                });
            }

            const parsedDate = new Date(firstPaymentDate);

            if (isNaN(parsedDate.getTime())) {
                return res.status(400).json({
                    message: "Invalid starting payment date"
                });
            }

            const scheduleChanged =
                previousType !== "every_30_days" ||
                previousStartDate !== parsedDate.getTime();

            if (scheduleChanged) {
                salary.firstPaymentDate = parsedDate;
                salary.nextPaymentDate = parsedDate;
            }
        }

        await salary.save();

        res.json({
            message: "Salary settings updated successfully",
            salary
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// RECORD SALARY PAYMENT
exports.recordSalaryPayment = async (req, res) => {
    const session = await Salary.startSession();

    try {
        session.startTransaction();

        const salary = await Salary.findOne({
            user: req.user.id
        }).session(session);

        if (!salary) {
            await session.abortTransaction();

            return res.status(404).json({
                message: "Salary settings not found"
            });
        }

        const paymentDate = req.body.paidDate
            ? new Date(req.body.paidDate)
            : new Date();

        if (isNaN(paymentDate.getTime())) {
            await session.abortTransaction();

            return res.status(400).json({
                message: "Invalid payment date"
            });
        }

        const paymentAmount = req.body.amount === undefined
            ? salary.amount
            : Number(req.body.amount);

        if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
            await session.abortTransaction();

            return res.status(400).json({
                message: "Payment amount must be greater than zero"
            });
        }

        // Prevent duplicate payments on the same date
        const paymentDateKey = paymentDate.toISOString().slice(0, 10);

        const duplicatePayment = salary.paymentHistory.some(
            (payment) =>
                new Date(payment.paidDate).toISOString().slice(0, 10) ===
                paymentDateKey
        );

        if (duplicatePayment) {
            await session.abortTransaction();

            return res.status(400).json({
                message: "Salary payment already recorded for this date"
            });
        }

        // Save salary history
        salary.paymentHistory.push({
            amount: paymentAmount,
            paidDate: paymentDate,
            periodMonth: paymentDate.getMonth() + 1,
            periodYear: paymentDate.getFullYear()
        });

        // Calculate next salary date
        salary.nextPaymentDate = calculateNextPaymentDate(
            salary.salaryType,
            paymentDate,
            salary.salaryDay
        );if (salary.salaryType === "every_30_days") {
    salary.nextPaymentDate = calculateNextPaymentDate(
        salary.salaryType,
        paymentDate,
        salary.salaryDay
    );
} else {
    salary.nextPaymentDate = calculateNextPaymentDate(
        salary.salaryType,
        salary.nextPaymentDate,
        salary.salaryDay
    );
}

        await salary.save({ session });

        // Create income transaction in the same database transaction
        await Transaction.create(
            [{
                user: req.user.id,
                title: "Monthly Salary",
                amount: paymentAmount,
                type: "income",
                category: "Salary",
                description: "Salary payment",
                date: paymentDate
            }],
            { session }
        );

        // Commit both operations together
        await session.commitTransaction();

        res.status(201).json({
            message: "Salary payment recorded successfully",
            salary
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