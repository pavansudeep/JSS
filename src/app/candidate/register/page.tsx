"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserCircle, Camera } from "lucide-react";
import Link from "next/link";
import { auth } from "@/lib/firebase";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";

export default function CandidateRegister() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProfilePhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const createCandidateUser = (name: string, email: string, password: string, avatar?: string) => {
    return {
      id: `c_${Date.now()}`,
      name,
      email,
      password,
      role: 'candidate',
      skills: [],
      experienceYears: 0,
      college: '',
      expLevel: '',
      preferredRoles: [],
      credibilityScore: 40,
      location: 'Remote',
      avatar: avatar || `https://i.pravatar.cc/150?u=${email}`,
      resumeUploaded: false
    };
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      const newUser = createCandidateUser(name, email, password, profilePhoto || undefined);
      const existing = JSON.parse(localStorage.getItem('users') || '[]');
      localStorage.setItem('users', JSON.stringify([...existing, newUser]));
      router.push('/candidate/login');
    }, 800);
  };

  const handleGoogleSignUp = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const gUser = result.user;

      const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
      let existing = storedUsers.find((u: any) => u.email === gUser.email && u.role === 'candidate');

      if (!existing) {
        existing = createCandidateUser(
          gUser.displayName || 'Candidate',
          gUser.email || '',
          '',
          profilePhoto || gUser.photoURL || undefined
        );
        localStorage.setItem('users', JSON.stringify([...storedUsers, existing]));
      }

      localStorage.setItem("user", JSON.stringify(existing));
      router.push('/candidate/dashboard');
    } catch (err: any) {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <form onSubmit={handleRegister} className="glass-card w-full max-w-md p-8 flex flex-col border border-slate-700/50">
        <div className="flex flex-col items-center mb-6">
          {/* Profile Photo Upload */}
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full border-4 border-slate-700 overflow-hidden bg-slate-800 flex items-center justify-center">
              {profilePhoto ? (
                <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <UserCircle size={48} className="text-indigo-400" />
              )}
            </div>
            <label className="absolute bottom-0 right-0 bg-indigo-600 hover:bg-indigo-500 p-2 rounded-full cursor-pointer shadow-lg transition-colors">
              <Camera size={14} className="text-white" />
              <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
            </label>
          </div>
          <h1 className="text-3xl font-bold text-center">Candidate Sign Up</h1>
          <p className="text-slate-400 text-center mt-2">Create an account to begin getting referrals.</p>
        </div>

        <button type="button" onClick={handleGoogleSignUp} disabled={loading} className="w-full flex items-center justify-center gap-3 bg-white text-slate-900 px-4 py-3 rounded-xl font-semibold hover:bg-slate-100 transition-all mb-6 shadow-md disabled:opacity-50">
          <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
          Sign Up with Google
        </button>

        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-slate-700"></div>
          <span className="text-xs text-slate-500 font-medium">OR</span>
          <div className="flex-1 h-px bg-slate-700"></div>
        </div>

        <div className="space-y-4 w-full">
          <div>
            <label className="text-sm font-semibold text-slate-300">Full Name</label>
            <input required value={name} onChange={e => setName(e.target.value)} type="text" className="w-full mt-1 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500" placeholder="John Doe" />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-300">Email Address (Username)</label>
            <input required value={email} onChange={e => setEmail(e.target.value)} type="email" className="w-full mt-1 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500" placeholder="john@example.com" />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-300">Create Password</label>
            <input required minLength={4} value={password} onChange={e => setPassword(e.target.value)} type="password" className="w-full mt-1 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500" placeholder="••••••••" />
          </div>
        </div>

        <button disabled={loading} type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white p-4 rounded-xl font-bold transition-all mt-8 disabled:opacity-50">
          {loading ? 'Creating Account...' : 'Continue with Email'}
        </button>
        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account? <Link href="/candidate/login" className="text-indigo-400 font-semibold hover:underline">Log In</Link>
        </p>
      </form>
    </div>
  );
}
