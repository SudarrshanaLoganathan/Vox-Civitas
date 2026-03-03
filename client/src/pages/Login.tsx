import { useState } from "react";
import { Eye, EyeOff, Lock, User, Shield, Crown } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";

export default function Login() {
  const [, navigate] = useLocation();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedPortal, setSelectedPortal] = useState<
    "citizen" | "authority" | "admin"
  >("citizen");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Username and password are required");
      return;
    }

    try {
      setLoading(true);
      const loggedIn = await login({ username, password });

      if (loggedIn.role === "authority") {
        navigate("/tracking");
      } else if (loggedIn.role === "admin") {
        navigate("/tracking");
      } else {
        navigate("/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "Invalid username or password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md bg-white p-8 rounded-xl shadow"
      >
        <h1 className="text-2xl font-bold text-center mb-2">Welcome Back</h1>
        <p className="text-center text-gray-500 mb-4">
          Sign in to VOX CIVITAS
        </p>

        {/* Portal selection */}
        <div className="flex justify-center gap-2 mb-6 text-xs">
          <button
            type="button"
            onClick={() => setSelectedPortal("citizen")}
            className={`px-3 py-1.5 rounded-full border ${
              selectedPortal === "citizen"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            Citizen Login
          </button>
          <button
            type="button"
            onClick={() => setSelectedPortal("authority")}
            className={`px-3 py-1.5 rounded-full border flex items-center gap-1 ${
              selectedPortal === "authority"
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            <Shield className="w-3 h-3" />
            Authority
          </button>
          <button
            type="button"
            onClick={() => setSelectedPortal("admin")}
            className={`px-3 py-1.5 rounded-full border flex items-center gap-1 ${
              selectedPortal === "admin"
                ? "bg-amber-600 text-white border-amber-600"
                : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            <Crown className="w-3 h-3" />
            Admin
          </button>
        </div>

        {/* Username */}
        <div className="relative mb-4">
          <User className="absolute left-3 top-3 text-gray-400" size={18} />
          <input
            className="w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        {/* Password */}
        <div className="relative mb-2">
          <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
          <input
            type={showPassword ? "text" : "password"}
            className="w-full pl-10 pr-10 py-2 border rounded-lg focus:outline-none focus:ring"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-2.5 text-gray-500"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <button
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-60"
          disabled={loading}
        >
          {loading ? "Signing In..." : "Sign In"}
        </button>

        <p className="text-center text-sm text-gray-600 mt-4">
          Don’t have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/signup")}
            className="text-blue-600 hover:underline"
          >
            Sign up
          </button>
        </p>

        <div className="mt-4 space-y-2 text-xs text-center text-slate-500">
          <p>
            Authorities and admins use the same sign‑in form with their assigned
            username and password. Choose the portal above to see which access
            level you&apos;re using.
          </p>
          <p>
            Need an authority or admin account?{" "}
            <a
              href="mailto:admin@voxcivitas.com?subject=VOX%20CIVITAS%20Access%20Request"
              className="text-blue-600 hover:underline"
            >
              Email the system administrator
            </a>
            .
          </p>
        </div>
      </form>
    </div>
  );
}
