const User = require("../models/User");
const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");
const Salary = require("../models/Salary");
const Payment = require("../models/Payment");
const SavingsGoal = require("../models/SavingsGoal");

// GET USER PROFILE
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE USER PROFILE
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Name is required",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        name: name.trim(),
        phone: phone ? phone.trim() : "",
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE USER ACCOUNT
exports.deleteAccount = async (req, res) => {
  const session = await User.startSession();

  try {
    session.startTransaction();

    const userId = req.user.id;

    // Check whether the user exists
    const user = await User.findById(userId).session(session);

    if (!user) {
      await session.abortTransaction();

      return res.status(404).json({
        message: "User not found.",
      });
    }

    // Delete user's transactions
    await Transaction.deleteMany(
      { user: userId },
      { session }
    );

    // Delete user's budgets
    await Budget.deleteMany(
      { user: userId },
      { session }
    );

    // Delete user's salary settings and history
await Salary.deleteMany(
    { user: userId },
    { session }
);

// Delete user's savings goals
await SavingsGoal.deleteMany(
    { user: userId },
    { session }
);

    // Delete user account
    await User.deleteOne(
      { _id: userId },
      { session }
    );

    await session.commitTransaction();

    res.status(200).json({
      message: "Account and all associated data deleted successfully.",
    });

  } catch (error) {
    await session.abortTransaction();

    res.status(500).json({
      message: error.message,
    });

  } finally {
    await session.endSession();
  }
};