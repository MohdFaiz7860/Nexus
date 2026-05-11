const express = require("express");
const Post = require("../models/Post");
const User = require("../models/User");
const jwt = require("jsonwebtoken");

const router = express.Router();

// Middleware for auth
function auth(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.userId = decoded.id;
    next();
  });
}

// Create post
router.post("/", auth, async (req, res) => {
  const post = new Post({ user: req.userId, content: req.body.content });
  await post.save();
  res.json(post);
});

// Get all posts
router.get("/", async (req, res) => {
  const posts = await Post.find().populate("user", "username").sort({ createdAt: -1 });
  res.json(posts);
});

// Like/unlike post
router.post("/:id/like", auth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  if (post.likes.includes(req.userId)) {
    post.likes.pull(req.userId);
  } else {
    post.likes.push(req.userId);
  }
  await post.save();
  res.json(post);
});

module.exports = router;