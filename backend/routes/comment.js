const express = require("express");
const Comment = require("../models/Comment");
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

// Add comment
router.post("/:postId", auth, async (req, res) => {
  const comment = new Comment({
    post: req.params.postId,
    user: req.userId,
    text: req.body.text
  });
  await comment.save();
  res.json(comment);
});

// Get comments for a post
router.get("/:postId", async (req, res) => {
  const comments = await Comment.find({ post: req.params.postId })
    .populate("user", "username")
    .sort({ createdAt: -1 });
  res.json(comments);
});

module.exports = router;
