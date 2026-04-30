import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import api from '../api';
import { Search, Briefcase, MapPin, Clock, Upload, FileText } from 'lucide-react';

const StudentDashboard = () => {
  const location = useLocation();
  const [jobs, setJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const getActiveTab = () => {
    const path = location.pathname;
    if (path.includes('/student/applications')) return 'applications';
    if (path.includes('/student/profile')) return 'profile';
    return 'browse';
  };

  const activeTab = getActiveTab();
  const [selectedJob, setSelectedJob] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [profile, setProfile] = useState({
    skills: '', education: '', experience: '', resumeUrl: ''
  });
  const [profileResume, setProfileResume] = useState(null);

  useEffect(() => {
    fetchJobs();
    fetchMyApplications();
    fetchProfile();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await api.get('/jobs');
      setJobs(response.data);
    } catch (error) {
      console.error('Failed to fetch jobs', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const response = await api.get('/applications/my-applications');
      setMyApplications(response.data);
    } catch (error) {
      console.error('Failed to fetch applications', error);
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await api.get('/auth/profile');
      if (response.data.profile) {
        setProfile(response.data.profile);
      }
    } catch (error) {
      console.error('Failed to fetch profile', error);
    }
  };

  const handleApply = async (jobId) => {
    try {
      const formData = new FormData();
      formData.append('jobId', jobId);
      if (resumeFile) {
        formData.append('resume', resumeFile);
      } else if (profile.resumeUrl) {
        // We can just use the stored resumeUrl if no new file is selected
        // The backend should handle this
      } else {
        alert('Please upload a resume first');
        return;
      }

      await api.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Application submitted successfully!');
      setSelectedJob(null);
      setResumeFile(null);
      fetchMyApplications();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to apply');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('profile', JSON.stringify(profile));
      if (profileResume) {
        formData.append('resume', profileResume);
      }

      await api.put('/auth/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Profile updated successfully!');
      setProfileResume(null);
      fetchProfile();
    } catch (error) {
      console.error('Failed to update profile', error);
      alert('Failed to update profile');
    }
  };

  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.skills.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Career Center</h1>
        <div className="flex gap-2">
          <Link to="/student" className={`btn ${activeTab === 'browse' ? 'btn-primary' : 'btn-outline'} btn-sm`}>Browse Jobs</Link>
          <Link to="/student/applications" className={`btn ${activeTab === 'applications' ? 'btn-primary' : 'btn-outline'} btn-sm`}>My Applications</Link>
          <Link to="/student/profile" className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-outline'} btn-sm`}>My Profile</Link>
        </div>
      </div>

      {activeTab === 'browse' && (
        <>
          <div className="mb-6" style={{ position: 'relative', maxWidth: '500px' }}>
            <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search roles, companies, or skills..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-light)' }}>Loading jobs...</div>
          ) : filteredJobs.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
              <Briefcase size={48} style={{ margin: '0 auto 1rem', color: 'var(--text-light)', opacity: 0.5 }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No active jobs found</h3>
              <p style={{ color: 'var(--text-light)' }}>Try a different search term or check back later.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredJobs.map(job => (
                <div key={job.id} className="card job-card flex flex-col hover:shadow-lg transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex gap-4 items-start">
                      {job.imageUrl && (
                        <img 
                          src={import.meta.env.PROD ? job.imageUrl : `http://localhost:5000${job.imageUrl}`} 
                          alt={job.company} 
                          style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '8px' }} 
                        />
                      )}
                      <div>
                        <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{job.title}</h3>
                        <p style={{ fontWeight: '600', color: 'var(--text-color)' }}>{job.company}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '0.25rem' }}>
                          Posted by: <span style={{ fontWeight: '500', color: 'var(--primary-color)' }}>{job.postedByRef?.name || 'Admin'}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mb-4 mt-2">
                    <span className="badge badge-blue flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
                    <span className="badge badge-gray flex items-center gap-1">{job.salary || 'Competitive'}</span>
                    {new Date(job.expiresAt) < new Date() && (
                       <span className="badge badge-red flex items-center gap-1">Expired</span>
                    )}
                  </div>

                  <p style={{ fontSize: '0.875rem', color: 'var(--text-light)', marginBottom: '1rem', flex: 1 }}>
                    {job.description.length > 120 ? `${job.description.substring(0, 120)}...` : job.description}
                  </p>
                  
                  <div className="text-xs text-gray-500 mb-4">
                    <strong>Skills:</strong> {job.skills}
                  </div>
                  
                  {(() => {
                    const isExpired = new Date(job.expiresAt) < new Date();
                    const application = Array.isArray(myApplications) ? myApplications.find(app => (app.jobId === job.id)) : null;
                    
                    if (isExpired) {
                      return <button disabled className="btn btn-outline btn-sm w-full mt-auto cursor-not-allowed opacity-60">Job Expired</button>;
                    }

                    if (application) {
                      return (
                        <div className="mt-auto">
                          <div className={`badge ${application.status === 'Shortlisted' ? 'badge-green' : application.status === 'Rejected' ? 'badge-red' : 'badge-blue'} w-full justify-center mb-2`} style={{ padding: '0.5rem' }}>
                            Status: {application.status || 'Applied'}
                          </div>
                          <button onClick={() => setSelectedJob(job)} className="btn btn-outline btn-sm w-full">View Details</button>
                        </div>
                      );
                    }
                    return <button onClick={() => setSelectedJob(job)} className="btn btn-primary btn-sm w-full mt-auto">View Details</button>;
                  })()}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'applications' && (
        <div className="card" style={{ padding: 0 }}>
          <div className="card-table-container">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th className="table-th text-left">Job / Company</th>
                  <th className="table-th text-left">Applied Date</th>
                  <th className="table-th text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {myApplications.length === 0 ? (
                  <tr><td colSpan="3" className="p-8 text-center text-gray-500">You haven't applied to any jobs yet.</td></tr>
                ) : (
                  myApplications.map(app => (
                    <tr key={app.id}>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {app.Job?.imageUrl ? (
                            <img src={import.meta.env.PROD ? app.Job.imageUrl : `http://localhost:5000${app.Job.imageUrl}`} alt="" className="table-img" />
                          ) : (
                            <div className="table-img flex items-center justify-center bg-gray-100 text-gray-400">
                              <Briefcase size={18} />
                            </div>
                          )}
                          <div>
                            <span className="table-cell-title">{app.Job?.title}</span>
                            <span className="table-cell-sub">{app.Job?.company}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="table-cell-title">{new Date(app.createdAt).toLocaleDateString()}</span>
                        <span className="table-cell-sub">{new Date(app.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </td>
                      <td className="p-4">
                        <span className={`badge ${app.status === 'Accepted' ? 'badge-green' : app.status === 'Rejected' ? 'badge-red' : 'badge-blue'}`}>
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="card max-w-2xl mx-auto">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Professional Profile</h2>
          <form onSubmit={handleUpdateProfile}>
            <div className="form-group">
              <label className="form-label">Key Skills</label>
              <input type="text" className="form-control" placeholder="e.g. React, Node.js, SQL" 
                value={profile.skills} onChange={e => setProfile({...profile, skills: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Education</label>
              <textarea className="form-control" rows="2" placeholder="e.g. B.Tech in CS"
                value={profile.education} onChange={e => setProfile({...profile, education: e.target.value})}></textarea>
            </div>
            <div className="form-group">
              <label className="form-label">Work Experience</label>
              <textarea className="form-control" rows="3" placeholder="Describe your past roles..."
                value={profile.experience} onChange={e => setProfile({...profile, experience: e.target.value})}></textarea>
            </div>
            <div className="form-group">
              <label className="form-label">Resume Document (PDF/Word)</label>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <input type="file" className="form-control" accept=".pdf,.doc,.docx"
                    onChange={e => setProfileResume(e.target.files[0])} />
                </div>
                {profile.resumeUrl && (
                  <a href={import.meta.env.PROD ? profile.resumeUrl : `http://localhost:5000${profile.resumeUrl}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm flex items-center gap-2">
                    <FileText size={16} /> View Current
                  </a>
                )}
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '0.5rem' }}>
                Upload your latest resume. Only PDF and Word documents are supported.
              </p>
            </div>
            <button type="submit" className="btn btn-primary w-full mt-4 flex items-center justify-center gap-2">
               <Upload size={18} /> Save Profile Changes
            </button>
          </form>
        </div>
      )}

      {/* Job Details Modal */}
      {selectedJob && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex gap-4 items-center">
                {selectedJob.imageUrl && (
                  <img 
                    src={import.meta.env.PROD ? selectedJob.imageUrl : `http://localhost:5000${selectedJob.imageUrl}`} 
                    alt={selectedJob.company} 
                    style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '12px' }} 
                  />
                )}
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{selectedJob.title}</h2>
                  <p style={{ fontSize: '1.125rem', fontWeight: '600' }}>{selectedJob.company}</p>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
                    Posted by: <span style={{ fontWeight: '600', color: 'var(--primary-color)' }}>{selectedJob.postedByRef?.name || 'Admin'}</span>
                  </p>
                </div>
              </div>
              <button onClick={() => setSelectedJob(null)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
            </div>

            <div className="flex flex-wrap gap-3 mb-6">
              <div className="flex items-center gap-1 text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                <MapPin size={16} /> {selectedJob.location}
              </div>
              <div className="flex items-center gap-1 text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                <Briefcase size={16} /> {selectedJob.salary || 'Competitive'}
              </div>
              <div className="flex items-center gap-1 text-sm text-red-600 bg-red-50 px-3 py-1 rounded-full">
                <Clock size={16} /> Expires: {new Date(selectedJob.expiresAt).toLocaleDateString()}
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-bold mb-2">Description</h4>
              <p className="text-gray-700 whitespace-pre-wrap">{selectedJob.description}</p>
            </div>

            <div className="mb-6">
              <h4 className="font-bold mb-2">Required Skills</h4>
              <p className="text-gray-700">{selectedJob.skills}</p>
            </div>

            <div className="mb-6">
              <h4 className="font-bold mb-2">Eligibility</h4>
              <p className="text-gray-700">{selectedJob.eligibility}</p>
            </div>

            <div className="border-t pt-6">
              {(() => {
                if (!selectedJob) return null;
                const application = Array.isArray(myApplications) ? myApplications.find(app => (app.jobId === selectedJob.id)) : null;
                if (application) {
                  return (
                    <div style={{ textAlign: 'center', padding: '1.5rem', backgroundColor: '#f8f9fb', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-light)', marginBottom: '0.5rem' }}>Your Application Status</p>
                      <span className={`badge ${application.status === 'Shortlisted' ? 'badge-green' : application.status === 'Rejected' ? 'badge-red' : 'badge-blue'}`} style={{ fontSize: '1rem', padding: '0.5rem 1.5rem' }}>
                        {application.status || 'Applied'}
                      </span>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '1rem' }}>Applied on {application.createdAt ? new Date(application.createdAt).toLocaleDateString() : 'N/A'}</p>
                    </div>
                  );
                }
                return (
                  <>
                    <label className="form-label">Apply with Resume (PDF or Word)</label>
                    <div className="flex flex-col gap-3">
                      <div className="flex gap-2 items-center">
                        <input type="file" className="form-control" accept=".pdf,.doc,.docx"
                          onChange={e => setResumeFile(e.target.files[0])} />
                      </div>
                      {profile.resumeUrl && !resumeFile && (
                        <p className="text-xs text-green-600 font-medium">✓ Using resume from your profile</p>
                      )}
                      <button onClick={() => handleApply(selectedJob.id)} className="btn btn-primary w-full py-3">Submit Application</button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
