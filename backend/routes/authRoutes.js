const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const { registerUser, login, getMe } = require("../controllers/authController");

router.post("/register", registerUser);
router.post("/login", login);
router.get("/me", authMiddleware, getMe);

module.exports = router;
