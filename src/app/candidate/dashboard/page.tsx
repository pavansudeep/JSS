"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Candidate, ReferralRequest, getCandidateRequests, mockEmployees } from "@/lib/mockDb";
import { Search, Briefcase, Clock, UploadCloud, FileText, User, Settings, MessageCircle, Camera } from "lucide-react";
import Link from "next/link";
import ChatBox from "@/components/ChatBox";

export default function CandidateDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<Candidate | null>(null);
  const [requests, setRequests] = useState<ReferralRequest[]>([]);

  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'chats'>('overview');

  const [isSettingUp, setIsSettingUp] = useState(false);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [college, setCollege] = useState("");
  const [expLevel, setExpLevel] = useState("fresher");
  const [expYears, setExpYears] = useState("0");
  const [skills, setSkills] = useState("");
  const [preferredRole, setPreferredRole] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProfilePhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  // Chat state
  const [activeChatRequest, setActiveChatRequest] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.role !== "candidate") {
        router.push("/candidate/login");
        return;
      }
      setUser(parsed);
      setRequests(getCandidateRequests(parsed.id));

      setName(parsed.name || "");
      setAge(parsed.age ? parsed.age.toString() : "");
      setCollege(parsed.college || "");
      setExpLevel(parsed.expLevel || "fresher");
      setExpYears(parsed.experienceYears ? parsed.experienceYears.toString() : "0");
      setSkills(parsed.skills ? parsed.skills.join(", ") : "");
      setPreferredRole(parsed.preferredRoles && parsed.preferredRoles[0] ? parsed.preferredRoles[0] : "");

      if (!parsed.college) {
        setIsSettingUp(true);
      }
    } else {
      router.push("/candidate/login");
    }
  }, [router]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const updatedUser = {
      ...user,
      name,
      age: age ? Number(age) : undefined,
      college,
      expLevel,
      experienceYears: expLevel === 'fresher' ? 0 : Number(expYears),
      skills: skills.split(',').map(s => s.trim()).filter(Boolean),
      preferredRoles: [preferredRole],
      resumeUploaded: resumeFile ? true : !!user.resumeUploaded,
      avatar: profilePhoto || user.avatar,
    };

    const existing = JSON.parse(localStorage.getItem('users') || '[]');
    const newUsers = existing.map((u: any) => u.id === user.id ? updatedUser : u);
    localStorage.setItem('users', JSON.stringify(newUsers));
    
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser as any);
    setIsSettingUp(false);
    setActiveTab('overview');
  };

  // Helper to get employee info for a request
  const getEmployeeForRequest = (req: ReferralRequest) => {
    const allUsers = JSON.parse(localStorage.getItem('users') || '[]');
    return mockEmployees.find(e => e.id === req.employeeId) || allUsers.find((u: any) => u.id === req.employeeId);
  };

  if (!user) return <div className="p-10 flex justify-center"><div className="animate-pulse flex space-x-4"><div className="h-4 bg-slate-800 rounded w-48"></div></div></div>;

  const acceptedRequests = requests.filter(r => r.status === 'accepted');

  const renderProfileForm = (isOnboarding: boolean = false) => (
    <div className={`flex flex-col items-center justify-center ${isOnboarding ? 'py-12' : 'py-0'} px-4 max-w-3xl mx-auto w-full`}>
      <form onSubmit={handleSaveProfile} className="glass-card w-full p-10 flex flex-col border border-slate-700/50 relative overflow-hidden">
        {isOnboarding && <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full" />}
        
        <h1 className="text-3xl font-bold mb-2">{isOnboarding ? 'Complete Your Profile' : 'Edit Profile'}</h1>
        <p className="text-slate-400 mb-8">{isOnboarding ? 'Add your details to get accurate AI matches.' : 'Update your personal and professional details below.'}</p>

        <div className="space-y-6 z-10 w-full mb-8">
          {/* Profile Photo */}
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-4 border-slate-700 overflow-hidden bg-slate-800 flex items-center justify-center">
                {(profilePhoto || user.avatar) ? (
                  <img src={profilePhoto || user.avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={32} className="text-indigo-400" />
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-indigo-600 hover:bg-indigo-500 p-1.5 rounded-full cursor-pointer shadow-lg transition-colors">
                <Camera size={12} className="text-white" />
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              </label>
            </div>
            <div>
              <p className="font-semibold text-white">Profile Photo</p>
              <p className="text-xs text-slate-400">Click the camera icon to upload</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-slate-300">Full Name</label>
              <input required value={name} onChange={e => setName(e.target.value)} type="text" className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-300">Age</label>
              <input required min="18" value={age} onChange={e => setAge(e.target.value)} type="number" className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500" placeholder="e.g. 25" />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-300">College / University</label>
            <input required value={college} onChange={e => setCollege(e.target.value)} type="text" className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500" placeholder="MIT, Stanford, etc." />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-slate-300">Experience Level</label>
              <select value={expLevel} onChange={e => setExpLevel(e.target.value)} className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500 text-white">
                <option value="fresher">Fresher</option>
                <option value="experienced">Experienced</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-300">Years of Experience</label>
              <input required min="0" value={expYears} onChange={e => setExpYears(e.target.value)} type="number" disabled={expLevel === 'fresher'} className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500 disabled:opacity-50 disabled:bg-slate-800" />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-300">Top Skills (comma separated)</label>
            <input required value={skills} onChange={e => setSkills(e.target.value)} type="text" className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500" placeholder="React, Node.js, Python" />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-300">Preferred Target Role</label>
            <input required value={preferredRole} onChange={e => setPreferredRole(e.target.value)} type="text" className="w-full mt-2 p-3 bg-slate-900 border border-slate-700 rounded-xl focus:outline-none focus:border-indigo-500" placeholder="Frontend Developer" />
          </div>

          <div className="pt-4">
            <label className="text-sm font-semibold text-slate-300 block mb-2">Upload Resume or Photo</label>
            <div className="w-full h-40 border-2 border-dashed border-slate-600 hover:border-indigo-500 rounded-2xl flex flex-col items-center justify-center bg-slate-900/50 transition-colors relative cursor-pointer">
              <input 
                type="file" 
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              {resumeFile ? (
                <>
                  <FileText size={32} className="text-indigo-400 mb-2" />
                  <p className="font-semibold text-md text-slate-200">{resumeFile.name}</p>
                  <p className="text-indigo-400 text-xs mt-1">Ready to upload</p>
                </>
              ) : user.resumeUploaded ? (
                <>
                  <FileText size={32} className="text-emerald-400 mb-2" />
                  <p className="font-semibold text-sm text-slate-300">Resume already uploaded</p>
                  <p className="text-emerald-400 text-xs mt-1">Click to replace</p>
                </>
              ) : (
                <>
                  <UploadCloud size={32} className="text-slate-400 mb-2" />
                  <p className="font-semibold text-sm text-slate-300">Drop your file here, or click</p>
                  <p className="text-slate-500 text-xs mt-1">PDF, DOCX, JPG</p>
                </>
              )}
            </div>
          </div>
        </div>

        <button type="submit" className="w-full z-10 bg-indigo-600 hover:bg-indigo-500 text-white p-4 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20">
          Save Profile
        </button>
      </form>
    </div>
  );

  if (isSettingUp) {
    return renderProfileForm(true);
  }

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto py-8">
      {/* Header card */}
      <div className="flex justify-between items-center bg-slate-900/40 p-8 rounded-3xl border border-slate-700/50 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full" />
        <div className="z-10 flex items-center gap-6">
          <img src={user.avatar} alt="Avatar" className="w-24 h-24 rounded-full border-4 border-slate-800 object-cover" />
          <div>
            <h1 className="text-3xl font-bold">{user.name} {user.age && <span className="text-xl text-slate-500 font-medium ml-2">({user.age} yo)</span>}</h1>
            <p className="text-indigo-400 font-medium tracking-wide">{(user.preferredRoles && user.preferredRoles.join(", ")) || "No roles set"}</p>
            <div className="flex gap-4 mt-2 text-sm text-slate-400">
              <span className="capitalize">{user.college || "No College"}</span>
              <span>•</span>
              <span>{user.experienceYears} Years Exp</span>
              <span>•</span>
              <span className="capitalize">{user.location}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 mb-2">
        <button 
          onClick={() => setActiveTab('overview')} 
          className={`flex items-center gap-2 px-6 py-3 font-semibold border-b-2 transition-all ${activeTab === 'overview' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
          <Briefcase size={18}/> Overview
        </button>
        <button 
          onClick={() => setActiveTab('chats')} 
          className={`flex items-center gap-2 px-6 py-3 font-semibold border-b-2 transition-all ${activeTab === 'chats' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
          <MessageCircle size={18}/> Chats
          {acceptedRequests.length > 0 && (
            <span className="bg-purple-500/20 text-purple-400 text-xs font-bold px-2 py-0.5 rounded-full">{acceptedRequests.length}</span>
          )}
        </button>
        <button 
          onClick={() => setActiveTab('profile')} 
          className={`flex items-center gap-2 px-6 py-3 font-semibold border-b-2 transition-all ${activeTab === 'profile' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
        >
          <Settings size={18}/> Edit Profile
        </button>
      </div>

      {activeTab === 'overview' ? (
        <>
          <div className="flex gap-4">
            <Link href="/candidate/search" className="glass-card flex-1 p-6 hover:bg-slate-800/80 transition-all flex items-center gap-4 group cursor-pointer border border-indigo-500/20">
              <div className="bg-indigo-500/20 p-4 rounded-xl text-indigo-400 group-hover:scale-110 transition-transform">
                <Search size={24} />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Find Referrers</h3>
                <p className="text-slate-400 text-sm">Get AI-matched with employees</p>
              </div>
            </Link>
            <div className="glass-card flex-[2] p-6 flex flex-col justify-center border border-slate-700/50">
              <div className="flex justify-between items-center mb-3">
                 <h3 className="text-xl font-semibold">Skills</h3>
                 {user.resumeUploaded && <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded-md flex items-center gap-1"><FileText size={12}/> Resume Ready</span>}
              </div>
              <div className="flex flex-wrap gap-2">
                {user.skills && user.skills.length > 0 ? user.skills.map((skill, idx) => (
                  <span key={idx} className="bg-slate-800 text-slate-300 border border-slate-700 px-3 py-1 rounded-full text-sm font-medium">
                    {skill}
                  </span>
                )) : <span className="text-slate-500 text-sm">No skills listed.</span>}
              </div>
            </div>
          </div>

          <div className="glass-card p-8 border border-slate-700/50">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Clock size={24} className="text-indigo-400" /> My Applications</h2>
            
            {requests.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <p className="text-lg">You haven't requested any referrals yet.</p>
                <Link href="/candidate/search" className="text-indigo-400 font-semibold hover:underline mt-2 inline-block">Find your first match →</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map(req => {
                  const emp = getEmployeeForRequest(req);
                  return (
                    <div key={req.id} className="flex justify-between items-center p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-colors">
                      <div>
                        <h4 className="font-semibold text-lg">Referral Request</h4>
                        <p className="text-slate-400 text-sm flex items-center gap-2 mt-1">
                          {emp && <span className="text-slate-300">{emp.company}</span>}
                          {" • "}Applied {new Date(req.appliedDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-4 py-1.5 rounded-full text-sm font-semibold capitalize border ${
                          req.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                          req.status === 'accepted' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                          req.status === 'interviewing' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                          req.status === 'hired' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                          {req.status}
                        </span>
                        {req.status === 'accepted' && (
                          <button onClick={() => { setActiveTab('chats'); setActiveChatRequest(req.id); }} className="flex items-center gap-1.5 text-sm px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-medium transition-all">
                            <MessageCircle size={14} /> Chat
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : activeTab === 'chats' ? (
        <div className="space-y-6">
          <div className="glass-card p-6 border border-slate-700/50">
            <h2 className="text-2xl font-bold mb-2 flex items-center gap-2"><MessageCircle size={24} className="text-purple-400" /> Your Conversations</h2>
            <p className="text-slate-400 text-sm mb-6">Chat in real-time with employees who accepted your referral requests.</p>

            {acceptedRequests.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <MessageCircle size={40} className="mx-auto mb-3 text-slate-600" />
                <p className="text-lg font-medium">No active chats yet</p>
                <p className="text-sm mt-1 text-slate-500">When an employee accepts your referral request, you can chat with them here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Chat list */}
                <div className="space-y-3">
                  {acceptedRequests.map(req => {
                    const emp = getEmployeeForRequest(req);
                    const isActive = activeChatRequest === req.id;
                    return (
                      <button 
                        key={req.id} 
                        onClick={() => setActiveChatRequest(isActive ? null : req.id)} 
                        className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-4 ${
                          isActive 
                            ? 'bg-purple-500/10 border-purple-500/30 shadow-lg shadow-purple-500/5' 
                            : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600'
                        }`}
                      >
                        <img src={emp?.avatar || 'https://i.pravatar.cc/40'} alt="" className="w-12 h-12 rounded-full border-2 border-slate-700 object-cover" />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-white truncate">{emp?.name || 'Employee'}</h4>
                          <p className="text-sm text-slate-400 truncate">{emp?.company} • {emp?.jobTitle}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse"></span>
                          <MessageCircle size={16} className={isActive ? "text-purple-400" : "text-slate-500"} />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Active chat */}
                <div>
                  {activeChatRequest && user ? (
                    (() => {
                      const emp = getEmployeeForRequest(acceptedRequests.find(r => r.id === activeChatRequest)!);
                      return (
                        <ChatBox
                          requestId={activeChatRequest}
                          currentUserId={user.id}
                          currentUserName={user.name}
                          currentUserRole="candidate"
                          otherUserName={emp?.name || 'Employee'}
                          onClose={() => setActiveChatRequest(null)}
                        />
                      );
                    })()
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full py-16 text-slate-500 bg-slate-900/30 rounded-2xl border border-dashed border-slate-800">
                      <MessageCircle size={32} className="mb-2" />
                      <p className="text-sm">Select a conversation to start chatting</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        renderProfileForm(false)
      )}

    </div>
  );
}
