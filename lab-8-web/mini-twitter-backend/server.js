// Lab 8: Express backend for the mini-twitter REST API.
// Storage is plain JS arrays (data is lost when the server restarts).
const express = require("express");
const app = express();

app.use(express.json());

// The Vite dev server (localhost:5173) is a different origin from this
// server (localhost:3000), so the browser requires CORS headers.
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204); // preflight
  next();
});

const posts = []; // { id, name, content }
const comments = []; // { id, postId, comment }
let nextPostId = 1;
let nextCommentId = 1;

const findPost = (idParam) => posts.find((p) => p.id === Number(idParam));

// Read all posts
app.get("/posts", (req, res) => {
  res.json(posts);
});

// Read one post
app.get("/posts/:id", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json(post);
});

// Upload a post
app.post("/posts", (req, res) => {
  // The frontend sends { name, content }; accept `title` too, since the
  // lab slide's example uses that field name.
  const name = req.body.name ?? req.body.title;
  const { content } = req.body;
  if (!name || !content) {
    return res.status(400).json({ error: "name and content are required" });
  }
  const post = { id: nextPostId++, name, content };
  posts.push(post);
  res.status(201).json(post);
});

// Edit a post
app.put("/posts/:id", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const name = req.body.name ?? req.body.title;
  const { content } = req.body;
  if (name !== undefined) post.name = name;
  if (content !== undefined) post.content = content;
  res.json(post);
});

// Delete a post (and its comments)
app.delete("/posts/:id", (req, res) => {
  const index = posts.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Post not found" });

  const [removed] = posts.splice(index, 1);
  for (let i = comments.length - 1; i >= 0; i--) {
    if (comments[i].postId === removed.id) comments.splice(i, 1);
  }
  res.status(204).end();
});

// Read a post's comments
app.get("/posts/:id/comments", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json(comments.filter((c) => c.postId === post.id));
});

// Add a comment to a post
app.post("/posts/:id/comments", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const { comment } = req.body;
  if (!comment) return res.status(400).json({ error: "comment is required" });

  const newComment = { id: nextCommentId++, postId: post.id, comment };
  comments.push(newComment);
  res.status(201).json(newComment);
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
