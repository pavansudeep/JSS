"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Employee, ReferralRequest, getEmployeeRequests, handleRequestStatus, mockCandidates, Job, mockJobs } from "@/lib/mockDb";
import { Check, X, Shield, LockKeyhole, Award, Briefcase, PlusCircle, Building, FileText, Settings, UserCircle } from "lucide-react";

export default function EmployeeDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<Employee | null>(null);
  const [requests, setRequests] = useState<(ReferralRequest & { candidateName: string; candidateScore: number; matchScore: number; avatar: string; skills: string[] })[]>([]);

  // Tabbing state
  const [activeTab, setActiveTab] = useState<'requests' | 'post-job' | 'profile'>('requests');

  // Job Listing Form State
  const [jobTitle, setJobTitle] = useState("");
  const [jobLocation, setJobLocation] = useState("");
  const [jobSkills, setJobSkills] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [postedJobs, setPostedJobs] = useState<Job[]>(mockJobs);

  // Profile Form State
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [jobTitleField, setJobTitleField] = useState("");
  const [location, setLocation] = useState("");
  const [skills, setSkills] = useState("");
  const [bio, setBio] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.role !== "employee") {
        router.push("/employee/login");
        return;
      }
      setUser(parsed);
      
      setName(parsed.name || "");
      setCompany(parsed.company || "");
      setJobTitleField(parsed.jobTitle || "");
      setLocation(parsed.location || "");
      setSkills(parsed.skills ? parsed.skills.join(", ") : "");
      setBio(parsed.bio || "");
      
      const emreqs = getEmployeeRequests(parsed.id);
      const enriched = emreqs.map(r => {
        const c = mockCandidates.find(c => c.id === r.candidateId) || JSON.parse(localStorage.getItem('users') || '[]').find((u: any) => u.id === r.candidateId);
        return {
          ...r,
          candidateName: r.status === 'pending' ? 'Hidden Candidate' : (c?.name || 'Unknown'),
          candidateScore: c?.credibilityScore || 0,
          matchScore: 92, 
          avatar: r.status === 'pending' ? 'https://i.pravatar.cc/150?u=hidden' : (c?.avatar || ''),
          skills: c?.skills || []
        };
      });
      setRequests(enriched);

      const storedJobs = JSON.parse(localStorage.getItem('jobs') || 'null');
      if (storedJobs) {
        setPostedJobs(storedJobs);
      } else {
        localStorage.setItem('jobs', JSON.stringify(mockJobs));
        setPostedJobs(mockJobs);
      }
    } else {
      router.push("/employee/login");
    }
  }, [router]);

  const updateStatus = (id: string, status: ReferralRequest['status']) => {
    handleRequestStatus(id, status);
    
    setRequests(prev => prev.map(r => {
      if (r.id === id) {
        const c = mockCandidates.find(c => c.id === r.candidateId) || JSON.parse(localStorage.getItem('users') || '[]').find((u: any) => u.id === r.candidateId);
        return {
          ...r,
          status,
          candidateName: status === 'accepted' ? (c?.name || 'Unknown') : r.candidateName,
          avatar: status === 'accepted' ? (c?.avatar || '') : r.avatar,
        };
      }
      return r;
    }));
  };

  const handlePostJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const newJob: Job = {
      id: `j_${Date.now()}`,
      companyName: user.company,
      employeeId: user.id,
      title: jobTitle,
      location: jobLocation,
      requiredSkills: jobSkills.split(',').map(s => s.trim()).filter(Boolean),
      description: jobDescription,
      companyType: user.companyType || 'MNC',
      payingScale: user.payingScale || '$150k - $200k',
      postedAt: new Date().toISOString()
    };

    const updatedJobs = [newJob, ...postedJobs];
    setPostedJobs(updatedJobs);
    localStorage.setItem('jobs', JSON.stringify(updatedJobs));

    setJobTitle("");
    setJobLocation("");
    setJobSkills("");
    setJobDescription("");
    setActiveTab('requests'); 
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const updatedUser = {
      ...user,
      name,
      company,
      jobTitle: jobTitleField,
      location,
      skills: skills.split(',').map(s => s.trim()).filter(Boolean),
      bio
    };

    const existing = JSON.parse(localStorage.getItem('users') || '[]');
    const newUsers = existing.map((u: any) => u.id === user.id ? updatedUser : u);
    localStorage.setItem('users', JSON.stringify(newUsers));
    
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser as any);
    
    // Switch to requests or show success state
    setActiveTab('requests');
  };

  if (!user) return <div className="p-10 flex justify-center"><div className="animate-pulse flex space-x-4"><div className="h-4 bg-slate-800 rounded w-48"></div></div></div>;

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto py-8 px-4">
      
      {/* Employee Header */}
      <div className="flex items-center justify-between glass p-8 rounded-3xl border border-slate-700/50 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-purple-500/10 blur-[80px] rounded-full" />
        <div className="z-10 flex flex-col space-y-1">
          <h1 className="text-3xl font-bold flex items-center gap-3">
             <Building className="text-purple-400" size={32}/> {user.company} Dashboard
          </h1>
          <p className="text-slate-400 mt-2 text-lg">Manage referral requests and open positions.</p>
        </div>
        <div className="z-10 flex gap-4">
          <div className="bg-slate-800/80 rounded-2xl px-6 py-4 flex flex-col items-center border border-slate-700">
            <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-1">Capacity</span>
            <span className="font-extrabold text-2xl">{user.referralCapacity - user.monthlyReferralsUsed} <span className="text-sm font-medium text-slate-500">left</span></span>
          </div>
          <div className="bg-slate-800/80 rounded-2xl px-6 py-4 flex flex-col items-center border border-slate-700">
            <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-1">Rep Score</span>
            <span className="font-extrabold text-emerald-400 text-2xl">{user.successRate}%</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 border-b border-slate-800 mb-2">
        <button 
          onClick={() => setActiveTab('requests')} 
          className={`flex items-center gap-2 px-6 py-3 font-semibold border-b-2 transition-all ${activeTab === 'requests' ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
          <Briefcase size={18}/> Referral Requests
        </button>
        <button 
          onClick={() => setActiveTab('post-job')} 
          className={`flex items-center gap-2 px-6 py-3 font-semibold border-b-2 transition-all ${activeTab === 'post-job' ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
          <PlusCircle size={18}/> Post a Job / Referral
        </button>
        <button 
          onClick={() => setActiveTab('profile')} 
          className={`flex items-center gap-2 px-6 py-3 font-semibold border-b-2 transition-all ${activeTab === 'profile' ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
          <Settings size={18}/> Edit Profile
        </button>
      </div>

      {activeTab === 'requests' && (
        <div className="space-y-6">
          {requests.length === 0 ? (
            <p className="text-slate-400 text-center py-10">No pending requests right now. Keep your profile updated to get matched!</p>
          ) : (
            requests.map(req => (
              <div key={req.id} className={`glass-card p-6 border ${req.status === 'pending' ? 'border-indigo-500/30' : 'border-slate-700/50'} relative transition-all`}>
                {req.status === 'pending' && (
                  <div className="absolute -top-3 -right-3 bg-indigo-500/90 text-white rounded-full p-2 shadow-lg backdrop-blur-md border border-indigo-400">
                    <LockKeyhole size={18} />
                  </div>
                )}
                
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <img src={req.avatar} className={`w-16 h-16 rounded-full border-2 ${req.status === 'pending' ? 'border-slate-700 blur-md brightness-50' : 'border-indigo-500'}`} alt="" />
                    <div>
                      <h3 className="text-xl font-bold flex items-center gap-2">
                         {req.candidateName}
                         {req.status === 'accepted' && <Shield size={16} className="text-emerald-400" />}
                      </h3>
                      <p className="text-slate-400 text-sm mt-1">Applying for: Job #{req.jobId}</p>
                      {req.status === 'pending' && <p className="text-xs text-indigo-400 font-medium tracking-wide">ACCEPT TO REVEAL IDENTITY</p>}
                    </div>
                  </div>

                  <div className="text-right flex gap-6">
                    <div className="flex flex-col items-center">
                      <span className="text-xs text-slate-400 mb-1">AI Match</span>
                      <span className="font-extrabold text-2xl text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">{req.matchScore}%</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-xs text-slate-400 mb-1">Credibility</span>
                      <span className="font-extrabold text-2xl text-emerald-400">{req.candidateScore}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/60 p-5 rounded-xl mb-6 border border-slate-800">
                  <p className="text-sm text-slate-300 leading-relaxed italic">"{req.message}"</p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {req.skills.map(s => <span key={s} className="bg-slate-800/80 text-xs px-2.5 py-1 rounded-md text-slate-300 font-medium border border-slate-700/50">{s}</span>)}
                  </div>
                </div>

                {req.status === 'pending' ? (
                  <div className="flex gap-3 mt-4 pt-4 border-t border-slate-800">
                    <button onClick={() => updateStatus(req.id, 'accepted')} className="flex-1 bg-indigo-600 hover:bg-indigo-500 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.01]">
                      <Check size={18} /> Accept request & reveal candidate
                    </button>
                    <button onClick={() => updateStatus(req.id, 'rejected')} className="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all text-slate-300 hover:text-white">
                      <X size={18} /> Reject anonymously
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center text-sm">
                    <span className={`px-4 py-1.5 rounded-full font-semibold ${req.status === 'accepted' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/20' : 'bg-red-500/20 text-red-400 border border-red-500/20'}`}>
                      Status: {req.status.toUpperCase()}
                    </span>
                    {req.status === 'accepted' && (
                      <button className="text-indigo-400 font-semibold hover:underline flex items-center gap-1">Complete Referral <Award size={14} /></button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'post-job' && (
        <div className="flex flex-col gap-8">
          <form onSubmit={handlePostJob} className="glass-card p-8 border border-slate-700/50 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2"><PlusCircle className="text-purple-400"/> Create New Referral Listing</h2>
              <p className="text-slate-400 mt-1">Post an open position at {user.company} so candidates can request referrals from you.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-semibold text-slate-300">Position Title</label>
                <input required value={jobTitle} onChange={e => setJobTitle(e.target.value)} type="text" className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="e.g. Senior Frontend Engineer" />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-300">Location</label>
                <input required value={jobLocation} onChange={e => setJobLocation(e.target.value)} type="text" className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="San Francisco, CA or Remote" />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-300">Required Skills (comma separated)</label>
              <input required value={jobSkills} onChange={e => setJobSkills(e.target.value)} type="text" className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="React, Node.js, GraphQL" />
            </div>

            <div className="flex flex-col h-full">
              <label className="text-sm font-semibold text-slate-300 flex items-center gap-2 mb-2"><FileText size={16}/> Job Description</label>
              <textarea required value={jobDescription} onChange={e => setJobDescription(e.target.value)} rows={6} className="w-full p-4 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500 resize-none leading-relaxed" placeholder="Describe the role, responsibilities, and ideal candidate profile here..."></textarea>
            </div>

            <button type="submit" className="self-end bg-purple-600 hover:bg-purple-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-purple-500/20">
              Post Listing
            </button>
          </form>

          {/* List of active listings */}
          <div className="glass-card p-8 border border-slate-700/50 mt-2">
             <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Briefcase size={20} className="text-purple-400"/> Your Active Listings</h2>
             
             {postedJobs.filter(j => j.companyName === user.company).length === 0 ? (
               <p className="text-slate-400">You haven't posted any jobs yet.</p>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {postedJobs.filter(j => j.companyName === user.company).map(job => (
                    <div key={job.id} className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 flex flex-col gap-2 hover:border-slate-700 transition-colors">
                       <h3 className="text-lg font-bold text-white">{job.title}</h3>
                       <p className="text-indigo-300 text-sm font-medium">{job.location}</p>
                       <p className="text-slate-400 text-sm mt-2 line-clamp-2">{job.description}</p>
                       <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-800/50">
                         {job.requiredSkills.map(s => <span key={s} className="bg-slate-800/80 text-xs px-2.5 py-1 rounded-md text-slate-300 border border-slate-700/50">{s}</span>)}
                       </div>
                    </div>
                  ))}
               </div>
             )}
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="glass-card p-10 flex flex-col border border-slate-700/50 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-4 mb-8">
            <UserCircle size={48} className="text-purple-400" />
            <div>
              <h1 className="text-2xl font-bold">Edit Profile</h1>
              <p className="text-slate-400">Update your visibility, bio, and role details over here.</p>
            </div>
          </div>

          <div className="space-y-6 w-full max-w-2xl">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-slate-300">Full Name</label>
                <input required value={name} onChange={e => setName(e.target.value)} type="text" className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-300">Location</label>
                <input required value={location} onChange={e => setLocation(e.target.value)} type="text" className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="San Francisco, CA" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-slate-300">Company</label>
                <input required value={company} onChange={e => setCompany(e.target.value)} type="text" className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-300">Job Title / Role</label>
                <input required value={jobTitleField} onChange={e => setJobTitleField(e.target.value)} type="text" className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-300">My Expertise / Skills (comma separated)</label>
              <input required value={skills} onChange={e => setSkills(e.target.value)} type="text" className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500" placeholder="React, Engineering Management, System Design" />
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-semibold text-slate-300 mb-2">Professional Bio</label>
              <textarea value={bio} onChange={e => setBio(e.target.value)} rows={4} className="w-full p-4 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500 resize-none leading-relaxed" placeholder="Tell candidates a bit about your experience, what you look for in referrals, and your background..."></textarea>
            </div>
          </div>

          <div className="mt-8">
            <button type="submit" className="bg-purple-600 hover:bg-purple-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-purple-500/20">
              Save Profile Changes
            </button>
          </div>
        </form>
      )}

    </div>
  );
}
