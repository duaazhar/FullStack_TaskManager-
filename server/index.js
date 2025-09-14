require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { admin, db } = require("./firebase"); // server/firebase.js

const app = express();
app.use(cors());
app.use(express.json());

// ---------- Auth middleware ----------
async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const [type, token] = authHeader.split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({
      error:
        "Missing or invalid Authorization header. Expected: 'Authorization: Bearer <token>'",
    });
  }

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded; // contains uid, email, etc.
    next();
  } catch (err) {
    console.error("Error verifying Firebase ID token:", err.message || err);
    return res.status(401).json({ error: "Invalid or expired ID token" });
  }
}

// ---------- Helpers ----------
function serializeTask(doc) {
  const data = doc.data();
  return {
    id: doc.id,
    title: data.title || "",
    description: data.description || "",
    category: data.category || "General",
    priority: data.priority || "Low",
    status: data.status || "Incomplete",
    userId: data.userId,
    createdAt: data.createdAt ? data.createdAt.toDate().toISOString() : null,
    updatedAt: data.updatedAt ? data.updatedAt.toDate().toISOString() : null,
    deadline: data.deadline ? data.deadline.toDate().toISOString() : null,
  };
}

// ---------- Routes ----------
app.get("/", (req, res) => res.send("Express backend running!"));

// Create a task
app.post("/api/tasks", authenticate, async (req, res) => {
  try {
    const {
      title,
      description = "",
      category = "General",
      priority = "Low",
      deadline,
      status = "Incomplete",
    } = req.body;

    if (!title || typeof title !== "string") {
      return res.status(400).json({ error: "Title is required" });
    }

    const now = admin.firestore.Timestamp.now();
    let deadlineTs = null;
    if (deadline) {
      const date = new Date(deadline);
      if (isNaN(date.getTime())) {
        return res.status(400).json({ error: "Invalid deadline format" });
      }
      deadlineTs = admin.firestore.Timestamp.fromDate(date);
    }

    const task = {
      userId: req.user.uid, // ✅ tie task to logged-in user
      title,
      description,
      category,
      priority,
      status,
      createdAt: now,
      updatedAt: now,
      deadline: deadlineTs,
    };

    const docRef = await db.collection("tasks").add(task);
    const created = await docRef.get();
    res.status(201).json(serializeTask(created));
  } catch (err) {
    console.error("POST /api/tasks error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Get tasks for logged-in user (with optional filters)
app.get("/api/tasks", authenticate, async (req, res) => {
  try {
    const {
      status,
      category,
      priority,
      limit = 100,
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    let query = db.collection("tasks").where("userId", "==", req.user.uid);

    if (status) query = query.where("status", "==", status);
    if (category) query = query.where("category", "==", category);
    if (priority) query = query.where("priority", "==", priority);

    if (sortBy) {
      query = query.orderBy(
        sortBy,
        order.toLowerCase() === "asc" ? "asc" : "desc"
      );
    }

    query = query.limit(Math.min(parseInt(limit, 10) || 100, 500));

    const snapshot = await query.get();
    const tasks = snapshot.docs.map(serializeTask);
    res.json(tasks);
  } catch (err) {
    console.error("GET /api/tasks error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Get a single task by id
app.get("/api/tasks/:id", authenticate, async (req, res) => {
  try {
    const docRef = db.collection("tasks").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ error: "Task not found" });
    if (doc.data().userId !== req.user.uid)
      return res.status(403).json({ error: "Forbidden" });

    res.json(serializeTask(doc));
  } catch (err) {
    console.error("GET /api/tasks/:id error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Update a task
app.put("/api/tasks/:id", authenticate, async (req, res) => {
  try {
    const docRef = db.collection("tasks").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ error: "Task not found" });
    if (doc.data().userId !== req.user.uid)
      return res.status(403).json({ error: "Forbidden" });

    const updates = { ...req.body };
    if (updates.userId) delete updates.userId; // prevent hijack

    if (updates.deadline) {
      const date = new Date(updates.deadline);
      if (isNaN(date.getTime()))
        return res.status(400).json({ error: "Invalid deadline format" });
      updates.deadline = admin.firestore.Timestamp.fromDate(date);
    }

    updates.updatedAt = admin.firestore.Timestamp.now();

    await docRef.update(updates);
    const updated = await docRef.get();
    res.json(serializeTask(updated));
  } catch (err) {
    console.error("PUT /api/tasks/:id error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Delete a task
app.delete("/api/tasks/:id", authenticate, async (req, res) => {
  try {
    const docRef = db.collection("tasks").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ error: "Task not found" });
    if (doc.data().userId !== req.user.uid)
      return res.status(403).json({ error: "Forbidden" });

    await docRef.delete();
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/tasks/:id error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ---------- Start server ----------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
