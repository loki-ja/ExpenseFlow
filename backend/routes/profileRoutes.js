const express = require("express");
const router = express.Router();

const {
  getProfile,
  updateProfile,
  deleteAccount,
} = require("../controllers/profileController");

const protect = require("../middleware/authMiddleware");

// GET USER PROFILE
router.get("/", protect, getProfile);

// UPDATE USER PROFILE
router.put("/", protect, updateProfile);

// DELETE USER ACCOUNT
router.delete("/", protect, deleteAccount);

module.exports = router;