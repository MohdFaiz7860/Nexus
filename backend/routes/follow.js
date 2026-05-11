const express = require("express");
const User = require("../models/User");
const Follow = require("../models/Follow");
const jwt = require("jsonwebtoken");

const router = express.Router();

// Auth middleware
function auth(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.userId = decoded.id;
    next();
  });
}

// Follow user
router.post("/:id", auth, async (req, res) => {
  if (req.userId === req.params.id) return res.status(400).json({ error: "You cannot follow yourself" });

  const follow = new Follow({ follower: req.userId, following: req.params.id });
  await follow.save();

  await User.findByIdAndUpdate(req.userId, { $addToSet: { following: req.params.id } });
  await User.findByIdAndUpdate(req.params.id, { $addToSet: { followers: req.userId } });

  res.json({ message: "Followed successfully" });
});

// Unfollow user
router.delete("/:id", auth, async (req, res) => {
  await Follow.findOneAndDelete({ follower: req.userId, following: req.params.id });
  await User.findByIdAndUpdate(req.userId, { $pull: { following: req.params.id } });
  await User.findByIdAndUpdate(req.params.id, { $pull: { followers: req.userId } });

  res.json({ message: "Unfollowed successfully" });
});

module.exports = router;
