"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserCircle } from "lucide-react";
import Link from "next/link";
import { mockCandidates } from "@/lib/mockDb";
import { auth } from "@/lib/firebase";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";

export default function CandidateLogin() {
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
      const user = storedUsers.find((u: any) => u.email === email && u.password === password && u.role === 'candidate');
      
      const isDefaultMock = mockCandidates.find(c => c.email === email);

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
        router.push('/candidate/dashboard');
      } else if (isDefaultMock && password === "password123") {
        localStorage.setItem("user", JSON.stringify(isDefaultMock));
        router.push('/candidate/dashboard');
      } else {
        setError("Invalid email or password");
        setLoading(false);
      }
    }, 800);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const gUser = result.user;

      const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
      let existing = storedUsers.find((u: any) => u.email === gUser.email && u.role === 'candidate');

      if (!existing) {
        existing = {
          id: `c_${Date.now()}`,
          name: gUser.displayName || 'Candidate',
          email: gUser.email,
          password: '',
          role: 'candidate',
          skills: [],
          experienceYears: 0,
          college: '',
          expLevel: '',
          preferredRoles: [],
          credibilityScore: 40,
          location: 'Remote',
          avatar: gUser.photoURL || `https://i.pravatar.cc/150?u=${gUser.email}`,
          resumeUploaded: false
        };
        localStorage.setItem('users', JSON.stringify([...storedUsers, existing]));
      }

      localStorage.setItem("user", JSON.stringify(existing));
      router.push('/candidate/dashboard');
    } catch (err: any) {
      setError(err.message || "Google sign-in failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <form onSubmit={handleLogin} className="glass-card w-full max-w-md p-8 flex flex-col border border-slate-700/50">
        <div className="flex flex-col items-center mb-6">
          <UserCircle size={40} className="text-indigo-400 mb-3" />
          <h1 className="text-3xl font-bold">Candidate Login</h1>
          <p className="text-slate-400 text-center mt-2">Sign in to find matching referrers.</p>
        </div>

        {/* Google Sign-In Button */}
        <button type="button" onClick={handleGoogleLogin} disabled={loading} className="w-full flex items-center justify-center gap-3 bg-white text-slate-900 px-4 py-3 rounded-xl font-semibold hover:bg-slate-100 transition-all mb-6 shadow-md disabled:opacity-50">
          <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
          Continue with Google
        </button>

        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-slate-700"></div>
          <span className="text-xs text-slate-500 font-medium">OR</span>
          <div className="flex-1 h-px bg-slate-700"></div>
        </div>

        <div className="space-y-4 flex flex-col items-start w-full">
          <div className="w-full">
            <label className="text-sm text-slate-400">Email Address</label>
            <input required value={email} onChange={e => setEmail(e.target.value)} type="email" className="w-full mt-1 p-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500" placeholder="alice@example.com" />
          </div>
          <div className="w-full">
            <label className="text-sm text-slate-400">Password</label>
            <input required value={password} onChange={e => setPassword(e.target.value)} type="password" className="w-full mt-1 p-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500" placeholder="••••••••" />
          </div>
        </div>

        {error && <p className="text-red-400 text-sm mt-4 text-center bg-red-500/10 p-2 rounded-lg">{error}</p>}

        <button disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white p-4 rounded-xl font-semibold transition-all mt-6 disabled:opacity-50">
          {loading ? 'Signing in...' : 'Sign In with Email'}
        </button>

        <p className="mt-6 text-center text-sm text-slate-400">
          Don't have an account? <Link href="/candidate/register" className="text-indigo-400 hover:underline">Sign Up</Link>
        </p>
      </form>
      
      <div className="mt-8 text-center text-sm text-slate-500 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
        <p className="font-bold mb-1">Demo Credentials:</p>
        <p>Email: alice@example.com</p>
        <p>Pass: password123</p>
      </div>
    </div>
  );
}
