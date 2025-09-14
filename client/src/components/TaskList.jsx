// client/src/components/TaskList.jsx
import React, { useEffect, useState } from "react";
import { getTasks, createTask, updateTask, deleteTask } from "../api/tasks";
import { auth } from "../firebase";
import TaskForm from "./TaskForm";
import TaskCard from "./TaskCard";

export default function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sortOrder, setSortOrder] = useState("asc"); // "asc" or "desc"

  const loadTasks = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      console.error(err);
      setError(err?.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) loadTasks();
      else setTasks([]);
    });
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (payload) => {
    try {
      const created = await createTask(payload);
      setTasks((prev) => [created, ...prev]);
    } catch (err) {
      console.error(err);
      alert("Task creation failed");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this task?")) return;
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const newStatus = task.status === "Complete" ? "Incomplete" : "Complete";
      const updated = await updateTask(task.id, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    } catch (err) {
      console.error(err);
      alert("Update failed");
    }
  };

  const handleUpdate = async (id, updates) => {
    try {
      const updated = await updateTask(id, updates);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      console.error(err);
      alert("Update failed");
    }
  };

  // --- Derived Lists ---
  const activeTasks = tasks.filter((t) => t.status !== "Complete");
  const completedTasks = tasks.filter((t) => t.status === "Complete");

  // --- Sorting by deadline ---
  const sortedActive = [...activeTasks].sort((a, b) => {
    const da = a.deadline ? new Date(a.deadline) : null;
    const db = b.deadline ? new Date(b.deadline) : null;
    if (!da && !db) return 0;
    if (!da) return 1; // no deadline → push to end
    if (!db) return -1;
    return sortOrder === "asc" ? da - db : db - da;
  });

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6 text-center">Your Tasks</h2>

      <div className="mb-6">
        <TaskForm onCreate={handleCreate} />
      </div>

      <div className="flex justify-between items-center mb-4">
        {loading && <div className="text-gray-500">Loading tasks…</div>}
        {error && <div className="text-red-500">{error}</div>}

        <div>
          <label className="mr-2 font-medium">Sort by due date:</label>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="border rounded px-2 py-1"
          >
            <option value="asc">Earliest First</option>
            <option value="desc">Latest First</option>
          </select>
        </div>
      </div>

      {/* Active Tasks */}
      <div>
        {sortedActive.length === 0 && !loading && (
          <p className="text-gray-600">No active tasks — add one above.</p>
        )}
        <div className="grid gap-4">
          {sortedActive.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleComplete={handleToggleComplete}
              onDelete={handleDelete}
              onUpdate={handleUpdate}
            />
          ))}
        </div>
      </div>

      {/* Completed Tasks */}
      {completedTasks.length > 0 && (
        <div className="mt-10">
          <h3 className="text-xl font-semibold mb-3">Completed Tasks</h3>
          <div className="grid gap-3 opacity-80">
            {completedTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={handleToggleComplete}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
  
}
