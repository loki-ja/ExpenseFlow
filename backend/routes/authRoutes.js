const express = require("express");

const router = express.Router();

const {
  registerUser,
  loginUser,
  changePassword,
} = require("../controllers/authController");

router.post("/register", registerUser);

router.post("/login", loginUser);

router.put("/change-password", require("../middleware/authMiddleware"), changePassword);

module.exports = router;