import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import API from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      // Success Message
      toast.success(response.data.message);

      // Save JWT Token
      localStorage.setItem("token", response.data.token);

      // Redirect
      navigate("/dashboard");

    } catch (error) {
      toast.error(
        error.response?.data?.message || "Login Failed"
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 px-6">

      <div className="w-full max-w-xl bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl p-10">

        <h1 className="text-5xl font-extrabold text-white text-center">
          MediAssist AI
        </h1>

        <p className="text-center text-gray-300 text-lg mt-3">
          AI Powered Healthcare Platform
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 space-y-6"
        >

          {/* Email */}

          <div>
            <label className="text-white font-semibold">
              Email
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full h-16 mt-2 px-5 rounded-xl bg-white/10 border border-gray-500 text-white placeholder-gray-300 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400 transition text-lg"
            />
          </div>

          {/* Password */}

          <div>
            <label className="text-white font-semibold">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full h-16 mt-2 px-5 rounded-xl bg-white/10 border border-gray-500 text-white placeholder-gray-300 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400 transition text-lg"
            />
          </div>

          {/* Login Button */}

          <button
            type="submit"
            className="w-full h-16 bg-cyan-500 hover:bg-cyan-400 rounded-xl text-xl font-semibold text-white transition duration-300"
          >
            Login
          </button>

        </form>

        <p className="text-center text-gray-300 mt-8 text-lg">
          Don't have an account?

          <span
            onClick={() => navigate("/register")}
            className="text-cyan-400 hover:text-cyan-300 cursor-pointer ml-2"
          >
            Register
          </span>

        </p>

      </div>

    </div>
  );
}

export default Login;