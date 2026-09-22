import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePortfolio } from '../hooks/usePortfolio';
import { updatePortfolio } from '../api/portfolioApi';

import Cursor from '../components/Cursor';
import EvilModeOverlay from '../components/EvilModeOverlay';
import MatrixCanvas from '../components/canvas/MatrixCanvas';
import ParticleCanvas from '../components/canvas/ParticleCanvas';

const AdminMessages = React.lazy(() => import('./AdminMessages'));

export default function AdminDashboard() {
  const { logout, token } = useAuth();
  const navigate = useNavigate();
  const { data, loading, setData } = usePortfolio();

  const [formData, setFormData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [activeTab, setActiveTab] = useState('hero');
  const [profileData, setProfileData] = useState({
    username: '',
    password: '',
    securityQuestion: '',
    securityAnswer: '',
  });
  const [updatingProfile, setUpdatingProfile] = useState(false);

  useEffect(() => {
    if (data) {
      const { _id, __v, createdAt, updatedAt, ...cleanData } = data;
      // Normalize skills arrays: allow legacy string entries and convert them to objects
      if (cleanData.skills) {
        ['frontend', 'backend', 'database', 'languages'].forEach(cat => {
          if (Array.isArray(cleanData.skills[cat])) {
            cleanData.skills[cat] = cleanData.skills[cat].map(item => {
              if (typeof item === 'string') return { name: item, value: 50 };
                if (typeof item === 'number') return { name: '(unnamed skill)', value: item };
              // already an object
              return item;
            });
          }
        });
      }
      setFormData(cleanData);
    }
  }, [data]);

  useEffect(() => {
    const loadProfile = async () => {
      const username = localStorage.getItem('adminUsername') || '';
      setProfileData(prev => ({ ...prev, username }));

      if (!token) return;

      try {
        const res = await axios.get('/api/auth/profile', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProfileData(prev => ({
          ...prev,
          username: res.data.username || prev.username,
          securityQuestion: res.data.securityQuestion || prev.securityQuestion,
        }));
      } catch (err) {
        setMessage({ text: `ERROR: ${err.response?.data?.message || 'Unable to load admin profile'}`, type: 'error' });
      }
    };

    loadProfile();
  }, [token]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    try {
      setSaving(true);
      setMessage({ text: '', type: '' });
      const result = await updatePortfolio(formData);
      setData(result);
      setMessage({ text: 'TRANSMISSION SUCCESSFUL: Content deployed.', type: 'success' });
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/admin/login');
        return;
      }
      setMessage({ text: `ERROR: ${err.response?.data?.message || err.message}`, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      setUpdatingProfile(true);
      setMessage({ text: '', type: '' });
      const res = await axios.put('/api/auth/profile', profileData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      localStorage.setItem('adminUsername', res.data.username || profileData.username);
      setProfileData(prev => ({ ...prev, password: '', securityAnswer: '' }));
      setMessage({ text: 'ADMIN PROFILE UPDATED', type: 'success' });
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } catch (err) {
      setMessage({ text: `ERROR: ${err.response?.data?.message || err.message}`, type: 'error' });
    } finally {
      setUpdatingProfile(false);
    }
  };

  const updateField = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  // Array Handlers
  const handleArrayChange = (section, index, field, value) => {
    setFormData(prev => {
      const newArray = [...prev[section]];
      newArray[index] = { ...newArray[index], [field]: value };
      return { ...prev, [section]: newArray };
    });
  };

  const handleArrayAdd = (section, emptyItem) => {
    setFormData(prev => ({
      ...prev,
      [section]: [...(prev[section] || []), emptyItem]
    }));
  };

  const handleArrayRemove = (section, index) => {
    setFormData(prev => {
      const newArray = [...prev[section]];
      newArray.splice(index, 1);
      return { ...prev, [section]: newArray };
    });
  };

  // Nested Array Handlers (e.g. skills.frontend, education.certifications)
  const handleNestedArrayChange = (section, subsection, index, field, value) => {
    setFormData(prev => {
      const newSubArray = [...prev[section][subsection]];
      newSubArray[index] = { ...newSubArray[index], [field]: value };
      return { ...prev, [section]: { ...prev[section], [subsection]: newSubArray } };
    });
  };

  const handleNestedArrayAdd = (section, subsection, emptyItem) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [subsection]: [...(prev[section][subsection] || []), emptyItem]
      }
    }));
  };

  const handleNestedArrayRemove = (section, subsection, index) => {
    setFormData(prev => {
      const newSubArray = [...prev[section][subsection]];
      newSubArray.splice(index, 1);
      return { ...prev, [section]: { ...prev[section], [subsection]: newSubArray } };
    });
  };

  // Comma-separated strings parser
  const parseCommaList = (val) => val.split(',').map(s => s.trim()).filter(Boolean);

  if (loading || !formData) return <div className="min-h-screen grid place-items-center text-accent bg-bg"><div className="boot-terminal"><div className="boot-line">Loading system data...</div></div></div>;

  const tabs = [
    { id: 'hero', label: '01/Hero' },
    { id: 'about', label: '02/About' },
    { id: 'contact', label: '03/Contact' },
    { id: 'meta', label: '04/Meta' },
    { id: 'experience', label: '05/Experience' },
    { id: 'projects', label: '06/Projects' },
    { id: 'skills', label: '07/Skills' },
    { id: 'education', label: '08/Education' },
    { id: 'account', label: '09/Account' },
    { id: 'messages', label: 'Messages' }
  ];

  const currentTabLabel = tabs.find(t => t.id === activeTab)?.label || activeTab;

  return (
    <>
      <Cursor />
      <EvilModeOverlay />
      
      <MatrixCanvas />
      <ParticleCanvas />
      <div className="noise" aria-hidden="true"></div>
      <div className="scanline" aria-hidden="true"></div>

      <div className="min-h-screen relative z-10 p-[20px] max-[800px]:p-[10px] flex flex-col">
        <header className="site-header scrolled !static !w-full !max-w-none !mb-[20px] !transform-none flex items-center justify-between">
          <div className="brand">
            <span className="brand-mark animate-pulse">SYS</span>
            <span className="brand-copy">Admin<span>.Core</span></span>
          </div>
          <div className="flex items-center gap-[20px]">
            <a href="/" target="_blank" rel="noreferrer" className="text-muted text-[11px] hover:text-accent font-bold tracking-[0.1em] uppercase">View Site ↗</a>
            <button onClick={handleLogout} className="text-red-400 text-[11px] hover:text-red-300 font-bold tracking-[0.1em] uppercase">Terminate</button>
          </div>
        </header>

        {message.text && (
          <div className={`fixed top-[100px] right-[20px] z-50 p-[15px_20px] border glass-panel text-[11px] font-bold uppercase tracking-[0.1em] transition-all shadow-[0_20px_60px_rgba(0,0,0,0.6)] ${message.type === 'error' ? 'border-red-500 text-red-500' : 'border-accent text-accent'}`}>
            {message.text}
          </div>
        )}

        <div className="flex flex-1 gap-[20px] max-[800px]:flex-col">
          <div className="w-[220px] max-[800px]:w-full glass-panel flex flex-col gap-[2px] p-[10px] h-max tilt-card">
            <div className="border-b border-line pb-[8px] mb-[8px]">
              <div className="text-muted text-[10px] uppercase font-bold tracking-[0.1em] px-[12px] mb-[6px]">Front</div>
              {tabs.slice(0,8).map(t => (
                <button 
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`w-full p-[15px_20px] text-left text-[11px] font-bold tracking-[0.1em] uppercase transition-all border border-transparent ${activeTab === t.id ? 'bg-accent/10 border-line text-accent' : 'text-muted hover:text-text hover:bg-white/5'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div>
              <div className="text-muted text-[10px] uppercase font-bold tracking-[0.1em] px-[12px] mb-[6px]">Site</div>
              {[tabs[8], tabs[9]].map(t => (
                <button 
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`w-full p-[15px_20px] text-left text-[11px] font-bold tracking-[0.1em] uppercase transition-all border border-transparent ${activeTab === t.id ? 'bg-accent/10 border-line text-accent' : 'text-muted hover:text-text hover:bg-white/5'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 contact-terminal glass-panel p-[30px] overflow-y-auto max-h-[calc(100vh-140px)] tilt-card custom-scrollbar">
            {activeTab === 'account' ? (
              <div>
                <div className="mb-[30px] border-b border-line pb-[15px] flex justify-between items-end flex-wrap gap-[15px]">
                  <h2 className="m-0 font-display text-[28px] text-text uppercase tracking-tight">Account Security</h2>
                </div>
                <form onSubmit={handleProfileUpdate} className="grid md:grid-cols-2 gap-[15px]">
                  <label>
                    Username
                    <input
                      type="text"
                      value={profileData.username}
                      onChange={e => setProfileData({ ...profileData, username: e.target.value })}
                      required
                    />
                  </label>
                  <label>
                    New Password
                    <input
                      type="password"
                      value={profileData.password}
                      onChange={e => setProfileData({ ...profileData, password: e.target.value })}
                      placeholder="Leave blank to keep current"
                    />
                  </label>
                  <label className="md:col-span-2">
                    Security Question
                    <input
                      type="text"
                      value={profileData.securityQuestion}
                      onChange={e => setProfileData({ ...profileData, securityQuestion: e.target.value })}
                      required
                    />
                  </label>
                  <label className="md:col-span-2">
                    Security Answer
                    <input
                      type="text"
                      value={profileData.securityAnswer}
                      onChange={e => setProfileData({ ...profileData, securityAnswer: e.target.value })}
                      placeholder="Only update if you want to change it"
                    />
                  </label>
                  <div className="md:col-span-2 flex justify-end">
                    <button type="submit" disabled={updatingProfile} className="button primary magnetic !min-h-[40px] !px-[20px] !w-auto m-0">
                      <span>{updatingProfile ? 'Updating...' : 'Update Account'}</span><b>→</b>
                    </button>
                  </div>
                </form>
                <div className="mt-[30px] border-t border-line pt-[15px]">
                  <h3 className="text-[14px] text-accent mb-[10px]">Site Settings</h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={formData?.meta?.evilModeAllowed !== false} onChange={e => updateField('meta', 'evilModeAllowed', e.target.checked)} />
                    <div className="w-11 h-6 bg-line rounded-full peer-checked:bg-accent/60 peer-focus:ring-2 peer-focus:ring-accent/30 transition-colors" />
                    <div className="absolute left-[4px] top-[3px] w-4 h-4 bg-white rounded-full shadow transform peer-checked:translate-x-[18px] transition-transform" />
                    <span className="ml-[56px] text-[12px]">Enable Evil Mode (Easter Egg)</span>
                  </label>
                  <div className="mt-[12px] flex justify-end">
                    <button onClick={handleSave} className="button primary magnetic">Save Site Settings</button>
                  </div>
                </div>
              </div>
            ) : activeTab === 'messages' ? (
              <div>
                <div className="mb-[20px] border-b border-line pb-[10px]">
                  <h2 className="m-0 font-display text-[24px]">Messages</h2>
                </div>
                <div>
                  {/* Lazy load messages component to avoid bundling unless viewed */}
                  <React.Suspense fallback={<div>Loading...</div>}>
                    <AdminMessages />
                  </React.Suspense>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-[30px] border-b border-line pb-[15px] flex justify-between items-end flex-wrap gap-[15px]">
                  <h2 className="m-0 font-display text-[28px] text-text uppercase tracking-tight">{currentTabLabel} Configuration</h2>
                  <button 
                    onClick={handleSave}
                    disabled={saving}
                    className="button primary magnetic !min-h-[40px] !px-[20px] !w-auto m-0"
                  >
                    <span>{saving ? 'Syncing...' : 'Deploy Changes'}</span><b>→</b>
                  </button>
                </div>

                <form className="grid gap-[20px]" onSubmit={(e) => e.preventDefault()}>
                  {activeTab === 'hero' && (
                    <>
                      <label>Name<input type="text" value={formData.hero.name || ''} onChange={e => updateField('hero', 'name', e.target.value)} /></label>
                      <label>Title<input type="text" value={formData.hero.title || ''} onChange={e => updateField('hero', 'title', e.target.value)} /></label>
                      <label>Description<textarea value={formData.hero.description || ''} onChange={e => updateField('hero', 'description', e.target.value)} /></label>
                      <label>Terminal Prefix<input type="text" value={formData.hero.terminalPrefix || ''} onChange={e => updateField('hero', 'terminalPrefix', e.target.value)} /></label>
                      <label>Status Text<input type="text" value={formData.hero.statusText || ''} onChange={e => updateField('hero', 'statusText', e.target.value)} /></label>
                    </>
                  )}

                  {activeTab === 'about' && (
                    <>
                      <label>Heading<input type="text" value={formData.about.heading || ''} onChange={e => updateField('about', 'heading', e.target.value)} /></label>
                      <label>Signature<input type="text" value={formData.about.signature || ''} onChange={e => updateField('about', 'signature', e.target.value)} /></label>
                      <label>Bio Paragraphs (Comma-separated)<textarea value={formData.about.bio?.join(' | ') || ''} onChange={e => updateField('about', 'bio', e.target.value.split('|').map(s=>s.trim()))} /></label>
                    </>
                  )}

                  {activeTab === 'contact' && (
                    <>
                      <label>Heading<input type="text" value={formData.contact.heading || ''} onChange={e => updateField('contact', 'heading', e.target.value)} /></label>
                      <label>Email<input type="text" value={formData.contact.email || ''} onChange={e => updateField('contact', 'email', e.target.value)} /></label>
                      <label>Phone<input type="text" value={formData.contact.phone || ''} onChange={e => updateField('contact', 'phone', e.target.value)} /></label>
                      <label>Location<input type="text" value={formData.contact.location || ''} onChange={e => updateField('contact', 'location', e.target.value)} /></label>
                    </>
                  )}

                  {activeTab === 'meta' && (
                    <>
                      <label>Site Name<input type="text" value={formData.meta.siteName || ''} onChange={e => updateField('meta', 'siteName', e.target.value)} /></label>
                      <label>Site Title<input type="text" value={formData.meta.siteTitle || ''} onChange={e => updateField('meta', 'siteTitle', e.target.value)} /></label>
                      <label>Site Description<textarea value={formData.meta.siteDescription || ''} onChange={e => updateField('meta', 'siteDescription', e.target.value)} /></label>
                    </>
                  )}

                  {activeTab === 'experience' && (
                    <div className="grid gap-[20px]">
                      <label>Section Label<input type="text" value={formData.experience.sectionLabel || ''} onChange={e => updateField('experience', 'sectionLabel', e.target.value)} /></label>
                      <label>Section Heading (HTML ok, use &lt;em&gt; for italic)<input type="text" value={formData.experience.sectionHeading || ''} onChange={e => updateField('experience', 'sectionHeading', e.target.value)} /></label>
                      {formData.experience.items?.map((job, i) => (
                        <div key={i} className="p-[15px] border border-line bg-black/20 grid gap-[15px] relative">
                          <div className="flex justify-between items-center mb-[10px]">
                            <h4 className="m-0 text-accent text-[12px] uppercase">Experience Item {i+1}</h4>
                            <button type="button" onClick={() => handleNestedArrayRemove('experience', 'items', i)} className="text-[10px] font-bold tracking-[0.1em] text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-500 bg-red-500/10 px-[10px] py-[4px] uppercase transition-all">Remove Item</button>
                          </div>
                          <label>Company<input type="text" value={job.company || ''} onChange={e => handleNestedArrayChange('experience', 'items', i, 'company', e.target.value)} /></label>
                          <label>Role<input type="text" value={job.role || ''} onChange={e => handleNestedArrayChange('experience', 'items', i, 'role', e.target.value)} /></label>
                          <label>Period<input type="text" value={job.period || ''} onChange={e => handleNestedArrayChange('experience', 'items', i, 'period', e.target.value)} /></label>
                          <label>Type / Badge<input type="text" value={job.type || ''} onChange={e => handleNestedArrayChange('experience', 'items', i, 'type', e.target.value)} /></label>
                          <label>Status Label<input type="text" value={job.statusLabel || ''} onChange={e => handleNestedArrayChange('experience', 'items', i, 'statusLabel', e.target.value)} /></label>
                          <label>Bullets (Comma-separated)<textarea value={job.bullets?.join(', ') || ''} onChange={e => handleNestedArrayChange('experience', 'items', i, 'bullets', parseCommaList(e.target.value))} /></label>
                          <label>Tech Stack (Comma-separated)<input type="text" value={job.tech?.join(', ') || ''} onChange={e => handleNestedArrayChange('experience', 'items', i, 'tech', parseCommaList(e.target.value))} /></label>
                        </div>
                      ))}
                      <button type="button" onClick={() => handleNestedArrayAdd('experience', 'items', { company: 'New Company', role: 'Role', period: 'Date', type: 'FULL-TIME', statusLabel: 'ACTIVE', bullets: [], tech: [] })} className="button ghost"><span>+ Add Experience</span></button>
                    </div>
                  )}

                  {activeTab === 'projects' && (
                    <div className="grid gap-[20px]">
                      <label>Section Label<input type="text" value={formData.projects.sectionLabel || ''} onChange={e => updateField('projects', 'sectionLabel', e.target.value)} /></label>
                      <label>Section Heading (HTML ok, use &lt;em&gt; for italic)<input type="text" value={formData.projects.sectionHeading || ''} onChange={e => updateField('projects', 'sectionHeading', e.target.value)} /></label>
                      <label>Section Description<textarea value={formData.projects.sectionDescription || ''} onChange={e => updateField('projects', 'sectionDescription', e.target.value)} /></label>
                      {formData.projects.items?.map((proj, i) => (
                        <div key={i} className="p-[15px] border border-line bg-black/20 grid gap-[15px] relative">
                          <div className="flex justify-between items-center mb-[10px]">
                            <h4 className="m-0 text-accent text-[12px] uppercase">Project Item {i+1}</h4>
                            <button type="button" onClick={() => handleNestedArrayRemove('projects', 'items', i)} className="text-[10px] font-bold tracking-[0.1em] text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-500 bg-red-500/10 px-[10px] py-[4px] uppercase transition-all">Remove Item</button>
                          </div>
                          <label>Title<input type="text" value={proj.title || ''} onChange={e => handleNestedArrayChange('projects', 'items', i, 'title', e.target.value)} /></label>
                          <label>Type / Category<input type="text" value={proj.type || ''} onChange={e => handleNestedArrayChange('projects', 'items', i, 'type', e.target.value)} /></label>
                          <label>Badge<input type="text" value={proj.badge || ''} onChange={e => handleNestedArrayChange('projects', 'items', i, 'badge', e.target.value)} /></label>
                          <label>Description<textarea value={proj.description || ''} onChange={e => handleNestedArrayChange('projects', 'items', i, 'description', e.target.value)} /></label>
                          <label>Tech Stack (Comma-separated)<input type="text" value={proj.tech?.join(', ') || ''} onChange={e => handleNestedArrayChange('projects', 'items', i, 'tech', parseCommaList(e.target.value))} /></label>
                          <label>GitHub URL<input type="url" value={proj.githubUrl || ''} onChange={e => handleNestedArrayChange('projects', 'items', i, 'githubUrl', e.target.value)} placeholder="https://github.com/username/repo" /></label>
                          <label>Live URL<input type="url" value={proj.liveUrl || ''} onChange={e => handleNestedArrayChange('projects', 'items', i, 'liveUrl', e.target.value)} placeholder="https://example.com" /></label>
                          <label>Visual Style
                            <select
                              value={proj.visual || 'dashboard'}
                              onChange={e => handleNestedArrayChange('projects', 'items', i, 'visual', e.target.value)}
                              className="w-full border border-line outline-none p-[13px] text-text bg-accent/5 font-mono text-[11px] uppercase tracking-[0.1em]"
                            >
                              <option value="dashboard" className="bg-[#071611]">Dashboard (Print Press)</option>
                              <option value="kanban" className="bg-[#071611]">Kanban Board</option>
                              <option value="extension" className="bg-[#071611]">Chrome Extension</option>
                              <option value="game" className="bg-[#071611]">Pixel Game</option>
                            </select>
                          </label>
                        </div>
                      ))}
                      <button type="button" onClick={() => handleNestedArrayAdd('projects', 'items', { title: 'New Project', type: 'WEB APP', badge: 'LIVE', description: '', tech: [], githubUrl: '', liveUrl: '', visual: 'dashboard' })} className="button ghost"><span>+ Add Project</span></button>
                    </div>
                  )}

                  {activeTab === 'skills' && (
                    <div className="grid gap-[30px]">
                      <label>Section Label<input type="text" value={formData.skills.sectionLabel || ''} onChange={e => updateField('skills', 'sectionLabel', e.target.value)} /></label>
                      <label>Section Heading (HTML ok, use &lt;em&gt; for italic)<input type="text" value={formData.skills.sectionHeading || ''} onChange={e => updateField('skills', 'sectionHeading', e.target.value)} /></label>
                      {['frontend', 'backend', 'database', 'languages'].map(category => (
                        <div key={category} className="grid gap-[10px]">
                          <h3 className="text-accent text-[14px] uppercase border-b border-line pb-[10px] mb-[10px]">{category} Array</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-[10px]">
                            {formData.skills[category]?.map((skill, i) => (
                              <div key={i} className="flex gap-[10px] items-center">
                                <input type="text" placeholder="Skill Name (unnamed skill)" value={skill.name || ''} onChange={e => handleNestedArrayChange('skills', category, i, 'name', e.target.value)} className="flex-1 min-w-[180px] px-[12px] text-text bg-transparent outline-none" />
                                <input type="number" placeholder="Value (0-100)" value={skill.value || 0} onChange={e => handleNestedArrayChange('skills', category, i, 'value', Number(e.target.value))} className="w-[80px]" />
                                <button type="button" onClick={() => handleNestedArrayRemove('skills', category, i)} className="text-[10px] font-bold tracking-[0.1em] text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-500 bg-red-500/10 px-[10px] h-full uppercase transition-all">Remove</button>
                              </div>
                            ))}
                          </div>
                          <button type="button" onClick={() => handleNestedArrayAdd('skills', category, { name: 'New Skill', value: 50 })} className="button ghost text-[10px] !min-h-[30px] !px-[15px] justify-self-start"><span>+ Add Skill</span></button>
                        </div>
                      ))}
                      <div className="mt-[20px]">
                        <label>Soft Skills (Comma-separated)<textarea value={formData.skills.soft?.join(', ') || ''} onChange={e => updateField('skills', 'soft', parseCommaList(e.target.value))} /></label>
                      </div>
                    </div>
                  )}

                  {activeTab === 'education' && (
                    <div className="grid gap-[20px]">
                      <label>Section Label<input type="text" value={formData.education.sectionLabel || ''} onChange={e => updateField('education', 'sectionLabel', e.target.value)} /></label>
                      <label>Section Heading (HTML ok, use &lt;em&gt; for italic)<input type="text" value={formData.education.sectionHeading || ''} onChange={e => updateField('education', 'sectionHeading', e.target.value)} /></label>
                      <h3 className="text-accent text-[14px] uppercase border-b border-line pb-[10px]">Main Degree</h3>
                      <label>GPA<input type="text" value={formData.education.gpa || ''} onChange={e => updateField('education', 'gpa', e.target.value)} /></label>
                      <label>Period<input type="text" value={formData.education.period || ''} onChange={e => updateField('education', 'period', e.target.value)} /></label>
                      <label>Institution<input type="text" value={formData.education.institution || ''} onChange={e => updateField('education', 'institution', e.target.value)} /></label>
                      <label>Degree<input type="text" value={formData.education.degree || ''} onChange={e => updateField('education', 'degree', e.target.value)} /></label>
                      <label>Description<textarea value={formData.education.description || ''} onChange={e => updateField('education', 'description', e.target.value)} /></label>
                      
                      <h3 className="text-accent text-[14px] uppercase border-b border-line pb-[10px] mt-[20px]">Certifications Array</h3>
                      {formData.education.certifications?.map((cert, i) => (
                        <div key={i} className="p-[15px] border border-line bg-black/20 grid gap-[15px] relative">
                          <div className="flex justify-end mb-[5px]">
                            <button type="button" onClick={() => handleNestedArrayRemove('education', 'certifications', i)} className="text-[10px] font-bold tracking-[0.1em] text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-500 bg-red-500/10 px-[10px] py-[4px] uppercase transition-all">Remove Item</button>
                          </div>
                          <label>Year / Badge<input type="text" value={cert.year || ''} onChange={e => handleNestedArrayChange('education', 'certifications', i, 'year', e.target.value)} /></label>
                          <label>Title<input type="text" value={cert.title || ''} onChange={e => handleNestedArrayChange('education', 'certifications', i, 'title', e.target.value)} /></label>
                          <label>Institution<input type="text" value={cert.institution || ''} onChange={e => handleNestedArrayChange('education', 'certifications', i, 'institution', e.target.value)} /></label>
                        </div>
                      ))}
                      <button type="button" onClick={() => handleNestedArrayAdd('education', 'certifications', { year: 'YYYY', title: 'New Cert', institution: 'Issuer' })} className="button ghost"><span>+ Add Certification</span></button>
                    </div>
                  )}
                </form>
              </>
            )}
          </div>
        </div>
        
        <style>{`
          .custom-scrollbar::-webkit-scrollbar { width: 6px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(97,255,173,.2); border-radius: 4px; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(97,255,173,.4); }
        `}</style>
      </div>
    </>
  );
}
