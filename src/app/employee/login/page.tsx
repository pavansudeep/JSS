"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Users } from "lucide-react";
import Link from "next/link";
import { mockEmployees } from "@/lib/mockDb";

export default function EmployeeLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    setTimeout(() => {
      const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
      const user = storedUsers.find((u: any) => u.email === email && u.password === password && u.role === 'employee');
      
      const isDefaultMock = mockEmployees.find(c => c.email === email);

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
        router.push('/employee/requests');
      } else if (isDefaultMock && password === "password123") {
        localStorage.setItem("user", JSON.stringify(isDefaultMock));
        router.push('/employee/requests');
      } else {
        setError("Invalid email or password");
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <form onSubmit={handleLogin} className="glass-card w-full max-w-md p-8 flex flex-col border border-slate-700/50">
        <div className="flex flex-col items-center mb-6">
          <Users size={40} className="text-purple-400 mb-3" />
          <h1 className="text-3xl font-bold">Employee Login</h1>
          <p className="text-slate-400 text-center mt-2">Sign in to review referral requests.</p>
        </div>

        <div className="space-y-4 flex flex-col items-start w-full">
          <div className="w-full">
            <label className="text-sm text-slate-400">Email Address</label>
            <input required value={email} onChange={e => setEmail(e.target.value)} type="email" className="w-full mt-1 p-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="eve@topmnc.com" />
          </div>
          <div className="w-full">
            <label className="text-sm text-slate-400">Password</label>
            <input required value={password} onChange={e => setPassword(e.target.value)} type="password" className="w-full mt-1 p-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="password123" />
          </div>
        </div>

        {error && <p className="text-red-400 text-sm mt-4 text-center bg-red-500/10 p-2 rounded-lg">{error}</p>}

        <button disabled={loading} className="w-full bg-purple-600 hover:bg-purple-500 text-white p-4 rounded-xl font-semibold transition-all mt-6 disabled:opacity-50">
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <p className="mt-6 text-center text-sm text-slate-400">
          Don't have an account? <Link href="/employee/register" className="text-purple-400 hover:underline">Sign Up</Link>
        </p>
      </form>
      
      <div className="mt-8 text-center text-sm text-slate-500 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
        <p className="font-bold mb-1">Demo Credentials:</p>
        <p>Email: eve@topmnc.com</p>
        <p>Pass: password123</p>
      </div>
    </div>
  );
}
