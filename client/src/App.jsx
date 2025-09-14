import { useState, useEffect } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { auth } from "./firebase";
import { signOut } from "firebase/auth";
import Login from "./components/Login";
import SignUp from "./components/SignUp";
import TaskList from "./components/TaskList";
import Home from "./components/Home";   // ✅ Import Home

export default function App() {
  const [token, setToken] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        const t = await user.getIdToken();
        setToken(t);
      } else {
        setToken(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = (t) => {
    setToken(t);
    navigate("/tasks");
  };

  const handleLogout = async () => {
    await signOut(auth);
    setToken(null);
    navigate("/login");
  };

  return (
    <div>
      <nav className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">Task Manager</h1>
        <div className="space-x-4">
          <Link to="/">Home</Link>
          {!token && <Link to="/login">Login</Link>}
          {!token && <Link to="/register">Register</Link>}
          {token && <Link to="/tasks">Tasks</Link>}
          {token && (
            <button
              onClick={handleLogout}
              className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
            >
              Logout
            </button>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} /> 
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<SignUp onSignUp={handleLogin} />} />
        <Route
          path="/tasks"
          element={token ? <TaskList /> : <h2>Please log in to view tasks.</h2>}
        />
      </Routes>
    </div>
  );
}
