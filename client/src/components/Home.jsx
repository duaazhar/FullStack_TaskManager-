// client/src/components/Home.jsx
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white shadow-xl rounded-lg p-10 max-w-2xl text-center">
        <h1 className="text-4xl font-extrabold text-blue-600 mb-4">
          Welcome to Task Manager
        </h1>

        <p className="text-gray-600 mb-6 leading-relaxed">
          Task Manager is a simple and powerful app to help you stay organized.
          Add tasks, set priorities, mark them as complete, and manage your work
          with ease. Log in or sign up to start boosting your productivity today!
        </p>

        <div className="flex justify-center gap-4">
          <Link
            to="/register"
            className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition"
          >
            Sign Up
          </Link>
          <Link
            to="/login"
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition"
          >
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
}
