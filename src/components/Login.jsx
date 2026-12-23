
import { useState } from "react";
import {
  Bot,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";

import { auth } from "../firebase";
import { loginWithGoogle } from "../services/authServices";

const Login = ({ onAuthSuccess }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Email Login / Signup
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      let result;

      if (isSignup) {
        result = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
      } else {
        result = await signInWithEmailAndPassword(
          auth,
          email,
          password
        );
      }

      onAuthSuccess?.(result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Google Login
  const handleGoogleLogin = async () => {
    setError("");
    setSuccess("");
    setGoogleLoading(true);

    try {
      const user = await loginWithGoogle();
      onAuthSuccess?.(user);
    } catch (err) {
      console.log("Google Login Error:", err);
      setError(err.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  // Forgot Password
  const handleForgotPassword = async () => {
    if (!email) {
      setError("Please enter your email first.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess("Password reset email sent!");
      setError("");
    } catch (err) {
      console.log("Firebase Error:", err);
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0d12] px-4 py-8">
      <div className="w-full max-w-md bg-[#111318] border border-white/10 rounded-3xl p-8 shadow-2xl">

        {/* Logo */}
        <div className="flex justify-center mb-7">
          <div className="flex items-center gap-3">
            <div className="bg-violet-600 p-3 rounded-xl">
              <Bot size={27} className="text-white" />
            </div>

            <h1 className="text-2xl font-bold text-white">
              Nova<span className="text-violet-400">AI</span>
            </h1>
          </div>
        </div>

        {/* Heading */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-white">
            {isSignup ? "Create your account" : "Welcome Back"}
          </h2>

          <p className="text-gray-400 text-sm mt-2">
            {isSignup
              ? "Join NovaAI and start your AI journey."
              : "Sign in to continue your conversations."}
          </p>
        </div>

        {/* Google Login */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleLoading || loading}
          className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-100 disabled:opacity-50 text-gray-800 font-semibold py-3 rounded-xl transition"
        >
          <span className="text-xl font-bold text-blue-600">G</span>

          {googleLoading
            ? "Connecting..."
            : "Continue with Google"}
        </button>

        {/* Divider */}
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-white/10"></div>
          <span className="text-gray-500 text-xs">OR CONTINUE WITH EMAIL</span>
          <div className="flex-1 h-px bg-white/10"></div>
        </div>

        {/* Email Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email */}
          <div>
            <label className="text-sm text-gray-300 mb-2 block">
              Email Address
            </label>

            <div className="flex items-center gap-3 bg-[#1c1f26] border border-white/10 rounded-xl px-4">
              <Mail size={19} className="text-gray-500" />

              <input
                type="email"
                required
                value={email}
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full py-3 bg-transparent outline-none text-white text-sm placeholder:text-gray-500"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="text-sm text-gray-300 mb-2 block">
              Password
            </label>

            <div className="flex items-center gap-3 bg-[#1c1f26] border border-white/10 rounded-xl px-4">
              <Lock size={19} className="text-gray-500" />

              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                autoComplete={isSignup ? "new-password" : "current-password"}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full py-3 bg-transparent outline-none text-white text-sm placeholder:text-gray-500"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-500 hover:text-white"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {/* Forgot Password */}
          {!isSignup && (
            <div className="text-right">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-sm text-violet-400 hover:text-violet-300"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {/* Messages */}
          {error && (
            <p className="text-red-400 text-sm break-words">
              {error}
            </p>
          )}

          {success && (
            <p className="text-green-400 text-sm">
              {success}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition"
          >
            {loading
              ? "Please wait..."
              : isSignup
                ? "Create Account"
                : "Sign In"}

            {!loading && <ArrowRight size={19} />}
          </button>
        </form>

        {/* Switch Login / Signup */}
        <div className="mt-7 text-center text-sm text-gray-400">
          {isSignup
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup);
              setError("");
              setSuccess("");
            }}
            className="ml-2 text-violet-400 hover:text-violet-300 font-semibold"
          >
            {isSignup ? "Sign In" : "Sign Up"}
          </button>
        </div>

        <p className="text-center text-gray-600 text-xs mt-8">
          © 2026 NovaAI. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default Login;
