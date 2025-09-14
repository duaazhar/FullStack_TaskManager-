// client/src/components/TaskCard.jsx
import React, { useState } from "react";

export default function TaskCard({ task, onToggleComplete, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title || "");
  const [desc, setDesc] = useState(task.description || "");

  const formatDate = (iso) => {
    if (!iso) return "No deadline";
    const d = new Date(iso);
    if (isNaN(d)) return "Invalid date";
    return d.toLocaleString();
  };

  const handleSave = async () => {
    await onUpdate(task.id, { title: title.trim(), description: desc });
    setEditing(false);
  };

  return (
    <div style={{
      border: "1px solid #ccc",
      padding: 12,
      borderRadius: 8,
      marginBottom: 8,
      background: task.status === "Complete" ? "#f0fff0" : "white"
    }}>
      {editing ? (
        <>
          <input value={title} onChange={(e) => setTitle(e.target.value)} style={{ width: "100%", marginBottom: 8 }} />
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} style={{ width: "100%", marginBottom: 8 }} />
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={handleSave}>Save</button>
            <button onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </>
      ) : (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0 }}>{task.title}</h3>
            <div>
              <button onClick={() => onToggleComplete(task)}>{task.status === "Complete" ? "Mark Incomplete" : "Mark Complete"}</button>
              <button onClick={() => setEditing(true)} style={{ marginLeft: 8 }}>Edit</button>
              <button onClick={() => onDelete(task.id)} style={{ marginLeft: 8 }}>Delete</button>
            </div>
          </div>

          <p style={{ margin: "8px 0" }}>{task.description}</p>
          <div style={{ fontSize: 14, color: "#555" }}>
            <span>{task.category} · {task.priority}</span>
            <span style={{ marginLeft: 12 }}>{formatDate(task.deadline)}</span>
          </div>
        </>
      )}
    </div>
  );
}
