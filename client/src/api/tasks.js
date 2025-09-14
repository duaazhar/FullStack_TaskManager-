// client/src/api/tasks.js
import axios from "axios";
import { auth } from "../firebase"; // your client-side firebase.js

const API = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

async function withTokenHeaders() {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

export async function getTasks(params = {}) {
  const headers = await withTokenHeaders();
  const res = await API.get("/tasks", { params, headers });
  return res.data;
}

export async function getTask(id) {
  const headers = await withTokenHeaders();
  const res = await API.get(`/tasks/${id}`, { headers });
  return res.data;
}

export async function createTask(payload) {
  const headers = await withTokenHeaders();
  const res = await API.post("/tasks", payload, { headers });
  return res.data;
}

export async function updateTask(id, updates) {
  const headers = await withTokenHeaders();
  const res = await API.put(`/tasks/${id}`, updates, { headers });
  return res.data;
}

export async function deleteTask(id) {
  const headers = await withTokenHeaders();
  const res = await API.delete(`/tasks/${id}`, { headers });
  return res.data;
}
