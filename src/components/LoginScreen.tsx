import React, { useState } from "react";
import { Lock, Mail, User, Eye, EyeOff, UserPlus, Zap, CheckCircle, ShieldAlert } from "lucide-react";

interface LoginScreenProps {
  onLoginSuccess: (user: { email: string; name: string; role: string }) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("Financial Analyst");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Preloaded interactive quick-login credentials for testing
  const demoAccounts = [
    {
      role: "Pricing Admin",
      email: "admin@pricepilot.ai",
      name: "Sridharan Madhu",
      password: "adminsecurepass",
      desc: "Full permissions: approved target markups, price war simulations.",
      badge: "Full Access"
    },
    {
      role: "Financial Analyst",
      email: "analyst@pricepilot.ai",
      name: "Srinivasan K",
      password: "analystsecure123",
      desc: "Standard access: elasticity metrics & promotion ROI dashboards.",
      badge: "Standard"
    },
    {
      role: "Inventory Manager",
      email: "manager@pricepilot.ai",
      name: "Abishek R",
      password: "managersecure987",
      desc: "Operational view: SKU restocking alerts & manual markdowns.",
      badge: "Operational"
    }
  ];

  const handleDemoClick = (demo: typeof demoAccounts[0]) => {
    setIsSignUp(false);
    setEmail(demo.email);
    setPassword(demo.password);
    setName(demo.name);
    setRole(demo.role);
    setError("");
    setSuccessMsg("Filled credentials! Click 'Sign In' to enter.");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!email || !password || (isSignUp && !name)) {
      setError("Please fill out all required fields.");
      return;
    }

    if (!email.includes("@")) {
      setError("Please provide a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (isSignUp) {
      // Simulate registering
      const newUser = {
        email,
        name,
        role: role || "Financial Analyst"
      };
      // Save custom registered user to demo database format in localStorage
      localStorage.setItem(`custom_user_${email}`, JSON.stringify(newUser));
      setSuccessMsg("Account registered successfully! You can now log in.");
      setIsSignUp(false);
      setPassword("");
    } else {
      // Check demo accounts
      const matchedDemo = demoAccounts.find(
        (acc) => acc.email.toLowerCase() === email.toLowerCase() && acc.password === password
      );

      if (matchedDemo) {
        onLoginSuccess({
          email: matchedDemo.email,
          name: matchedDemo.name,
          role: matchedDemo.role
        });
        return;
      }

      // Check registered accounts
      const storedUserRaw = localStorage.getItem(`custom_user_${email}`);
      if (storedUserRaw) {
        const storedUser = JSON.parse(storedUserRaw);
        onLoginSuccess(storedUser);
        return;
      }

      setError("Invalid credentials. Use a quick-start demo card below or sign up!");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Background Ambience Sparks */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse"></div>

      <div className="w-full max-w-md z-10">
        {/* Brand Banner */}
        <div className="text-center mb-8">
          <div className="inline-flex bg-gradient-to-tr from-teal-500 to-indigo-600 p-3.5 rounded-2xl text-white shadow-xl shadow-teal-500/15 mb-4 border border-teal-400/20">
            <Zap className="h-8 w-8 animate-pulse text-white" />
          </div>
          <h2 className="text-3xl font-black tracking-tight bg-gradient-to-r from-teal-400 via-emerald-300 to-indigo-300 bg-clip-text text-transparent">
            PricePilot AI
          </h2>
          <p className="text-sm text-slate-400 mt-2 font-mono">
            Strategic Pricing & Margin Optimization Engine
          </p>
        </div>

        {/* Auth Glass Card */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-8 shadow-2xl backdrop-blur-md relative overflow-hidden">
          {/* Header switch buttons */}
          <div className="flex border-b border-slate-800 pb-4 mb-6">
            <button
              onClick={() => {
                setIsSignUp(false);
                setError("");
                setSuccessMsg("");
              }}
              className={`flex-1 text-center pb-2 text-sm font-bold transition-all ${
                !isSignUp
                  ? "text-teal-400 border-b-2 border-teal-400"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setIsSignUp(true);
                setError("");
                setSuccessMsg("");
              }}
              className={`flex-1 text-center pb-2 text-sm font-bold transition-all ${
                isSignUp
                  ? "text-teal-400 border-b-2 border-teal-400"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              Register New ID
            </button>
          </div>

          {/* Feedback Area */}
          {error && (
            <div className="mb-4 p-3 bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs rounded-xl flex items-start gap-2.5">
              <ShieldAlert className="h-4 w-4 text-violet-400 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs rounded-xl flex items-start gap-2.5">
              <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Core Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <User className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full bg-slate-950/70 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder:text-slate-600 outline-none transition"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder:text-slate-600 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 rounded-xl py-2.5 pl-10 pr-10 text-sm text-slate-200 placeholder:text-slate-600 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {isSignUp && (
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                  Assigned Corporate Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-slate-950/70 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 rounded-xl py-2.5 px-3.5 text-sm text-slate-200 outline-none transition"
                >
                  <option value="Pricing Admin">Pricing Admin</option>
                  <option value="Financial Analyst">Financial Analyst</option>
                  <option value="Inventory Manager">Inventory Manager</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              className="w-full mt-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-teal-500/10 text-sm"
            >
              {isSignUp ? <UserPlus className="h-4 w-4" /> : <Zap className="h-4 w-4" />}
              {isSignUp ? "Create Admin ID" : "Secure Sign In"}
            </button>
          </form>

          <div className="mt-4 text-center">
            <span className="text-[11px] text-slate-500 font-mono">
              ⚡ Secured with 256-bit simulated corporate auth protocols.
            </span>
          </div>
        </div>

        {/* Preset Evaluator Accounts Grid */}
        <div className="mt-8 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
              One-Click Demo Roles
            </span>
            <span className="text-[10px] text-teal-400 font-mono">Quick filling</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {demoAccounts.map((acc, idx) => (
              <div
                key={idx}
                onClick={() => handleDemoClick(acc)}
                className="bg-slate-900/50 hover:bg-slate-900 border border-slate-800/60 hover:border-teal-500/30 rounded-xl p-3 text-left transition cursor-pointer flex items-start justify-between gap-3 group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-200 group-hover:text-teal-400 transition">
                      {acc.name}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-850 border border-slate-800 text-slate-400 font-mono font-bold">
                      {acc.role}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">{acc.desc}</p>
                  <div className="text-[9px] text-slate-500 font-mono">
                    Email: <span className="text-slate-400">{acc.email}</span> | Pass: <span className="text-slate-400">{acc.password}</span>
                  </div>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-teal-500/10 text-teal-400 font-mono font-bold shrink-0">
                  {acc.badge}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
