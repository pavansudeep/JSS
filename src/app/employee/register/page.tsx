"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Users, ShieldCheck, Camera } from "lucide-react";
import Link from "next/link";
import { auth } from "@/lib/firebase";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";

export default function EmployeeRegister() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProfilePhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const createEmployeeUser = (name: string, email: string, password: string, company: string, employeeId: string, avatar?: string) => {
    return {
      id: `e_${Date.now()}`,
      name,
      email,
      password,
      role: 'employee',
      company,
      employeeId,
      jobTitle: 'Software Engineer',
      skills: ['React', 'TypeScript', 'Node.js'],
      referralCapacity: 5,
      monthlyReferralsUsed: 0,
      successRate: 100,
      activityScore: 80,
      location: 'Remote',
      avatar: avatar || `https://i.pravatar.cc/150?u=${email}`,
      companyType: 'MNC',
      payingScale: '$120k - $160k',
      postedAt: new Date().toISOString()
    };
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!employeeId.trim()) {
      setError("Employee ID is required for verification.");
      return;
    }

    setLoading(true);
    
    setTimeout(() => {
      const newUser = createEmployeeUser(name, email, password, company, employeeId, profilePhoto || undefined);
      const existing = JSON.parse(localStorage.getItem('users') || '[]');
      localStorage.setItem('users', JSON.stringify([...existing, newUser]));
      router.push('/employee/login');
    }, 800);
  };

  const handleGoogleSignUp = async () => {
    if (!company.trim() || !employeeId.trim()) {
      setError("Please fill in your Company Name and Employee ID before continuing with Google.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const gUser = result.user;

      const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
      let existing = storedUsers.find((u: any) => u.email === gUser.email && u.role === 'employee');

      if (!existing) {
        existing = createEmployeeUser(
          gUser.displayName || 'Employee',
          gUser.email || '',
          '',
          company,
          employeeId,
          profilePhoto || gUser.photoURL || undefined
        );
        localStorage.setItem('users', JSON.stringify([...storedUsers, existing]));
      }

      localStorage.setItem("user", JSON.stringify(existing));
      router.push('/employee/requests');
    } catch (err: any) {
      setError(err.message || "Google sign-in failed.");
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
                <Users size={40} className="text-purple-400" />
              )}
            </div>
            <label className="absolute bottom-0 right-0 bg-purple-600 hover:bg-purple-500 p-2 rounded-full cursor-pointer shadow-lg transition-colors">
              <Camera size={14} className="text-white" />
              <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
            </label>
          </div>
          <h1 className="text-3xl font-bold text-center">Employee Sign Up</h1>
          <p className="text-slate-400 text-center mt-2">Create an account to review referral requests.</p>
        </div>

        <div className="space-y-4 flex flex-col items-start w-full">
          <div className="w-full">
            <label className="text-sm text-slate-400">Full Name</label>
            <input required value={name} onChange={e => setName(e.target.value)} type="text" className="w-full mt-1 p-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="Eve Williams" />
          </div>
          <div className="w-full">
            <label className="text-sm text-slate-400">Company Email (Username)</label>
            <input required value={email} onChange={e => setEmail(e.target.value)} type="email" className="w-full mt-1 p-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="eve@topmnc.com" />
          </div>
          <div className="w-full">
            <label className="text-sm text-slate-400">Company Name</label>
            <input required value={company} onChange={e => setCompany(e.target.value)} type="text" className="w-full mt-1 p-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="TechCorp" />
          </div>

          <div className="w-full">
            <label className="text-sm text-slate-400 flex items-center gap-2">
              <ShieldCheck size={14} className="text-purple-400" /> Employee ID
              <span className="text-[10px] ml-auto text-purple-400 font-bold tracking-wider uppercase bg-purple-500/10 px-2 py-0.5 rounded">Required</span>
            </label>
            <input 
              required 
              value={employeeId} 
              onChange={e => setEmployeeId(e.target.value)} 
              type="text" 
              className="w-full mt-1 p-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" 
              placeholder="e.g. EMP-2024-00821" 
            />
            <p className="text-xs text-slate-500 mt-1">Your official company Employee ID is required to verify you as an authorized employee.</p>
          </div>

          <div className="w-full">
            <label className="text-sm text-slate-400">Password</label>
            <input required minLength={4} value={password} onChange={e => setPassword(e.target.value)} type="password" className="w-full mt-1 p-3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="••••••••" />
          </div>
        </div>

        {error && <p className="text-red-400 text-sm mt-4 text-center bg-red-500/10 p-2 rounded-lg">{error}</p>}

        <button disabled={loading} className="w-full bg-purple-600 hover:bg-purple-500 text-white p-4 rounded-xl font-semibold transition-all mt-6 disabled:opacity-50">
          {loading ? 'Creating Account...' : 'Create Employee Account'}
        </button>

        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-slate-700"></div>
          <span className="text-xs text-slate-500 font-medium">OR</span>
          <div className="flex-1 h-px bg-slate-700"></div>
        </div>

        <button type="button" onClick={handleGoogleSignUp} disabled={loading} className="w-full flex items-center justify-center gap-3 bg-white text-slate-900 px-4 py-3 rounded-xl font-semibold hover:bg-slate-100 transition-all shadow-md disabled:opacity-50">
          <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
          Sign Up with Google
        </button>
        
        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account? <Link href="/employee/login" className="text-purple-400 hover:underline">Log In</Link>
        </p>
      </form>
    </div>
  );
}
