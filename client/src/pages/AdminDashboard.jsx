import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api';
import { Users, Briefcase, Trash2, Plus, Mail, Shield, CheckCircle, XCircle } from 'lucide-react';

const AdminDashboard = () => {
  const location = useLocation();
  const [stats, setStats] = useState({ totalHRs: 0, totalStudents: 0, activeJobs: 0, totalApplications: 0 });
  const [hrs, setHrs] = useState([]);
  const [students, setStudents] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Map path to tab
  const getActiveTab = () => {
    const path = location.pathname;
    if (path.includes('/admin/hrs')) return 'hrs';
    if (path.includes('/admin/students')) return 'students';
    if (path.includes('/admin/jobs')) return 'jobs';
    if (path.includes('/admin/apps')) return 'apps';
    return 'hrs'; // Default
  };

  const activeTab = getActiveTab();
  const [showHrModal, setShowHrModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
  const [hrData, setHrData] = useState({ name: '', email: '', password: '' });
  const [jobData, setJobData] = useState({
    title: '', company: '', description: '', skills: '', location: '', salary: '', eligibility: '', expiresAt: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, hrsRes, studentsRes, jobsRes, appsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/hrs'),
        api.get('/admin/students'),
        api.get('/admin/jobs'),
        api.get('/admin/applications')
      ]);
      setStats(statsRes.data);
      setHrs(hrsRes.data);
      setStudents(studentsRes.data);
      setJobs(jobsRes.data);
      setApplications(appsRes.data);
    } catch (error) {
      console.error('Failed to fetch admin data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateHr = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/hrs', hrData);
      setShowHrModal(false);
      setHrData({ name: '', email: '', password: '' });
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create HR');
    }
  };

  const [jobImage, setJobImage] = useState(null);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(jobData).forEach(key => data.append(key, jobData[key]));
    if (jobImage) data.append('image', jobImage);

    try {
      await api.post('/jobs', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setShowJobModal(false);
      setJobImage(null);
      setJobData({ title: '', company: '', description: '', skills: '', location: '', salary: '', eligibility: '', expiresAt: '' });
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to post job');
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/toggle-status`);
      fetchData();
    } catch (error) {
      console.error('Failed to toggle status', error);
    }
  };

  const handleDeleteUser = async (id, role) => {
    if (window.confirm(`Delete ${role} account and all their data?`)) {
      try {
        await api.delete(`/admin/users/${id}`);
        fetchData();
      } catch (error) {
        console.error('Failed to delete user', error);
      }
    }
  };

  const handleDeleteJob = async (id) => {
    if (window.confirm('Remove this job post?')) {
      try {
        await api.delete(`/jobs/${id}`);
        fetchData();
      } catch (error) {
        console.error('Failed to delete job', error);
      }
    }
  };

  const handleUpdateStatus = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}/status`, { status });
      fetchData();
    } catch (error) {
      console.error('Failed to update application status', error);
      alert('Failed to update status. Note: Admin can only update status if they own the job or we need to bypass check.');
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading Admin Console...</div>;

  return (
    <div>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Admin Control Center</h1>
        
        <div className="flex flex-wrap gap-4">
          <div className="card flex items-center gap-3" style={{ padding: '0.75rem 1.25rem', marginBottom: 0 }}>
            <div style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '0.5rem', borderRadius: '8px' }}>
              <Shield size={18} />
            </div>
            <div>
              <p style={{ color: 'var(--text-light)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.025em' }}>HRs</p>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold' }}>{stats.totalHRs}</h3>
            </div>
          </div>
          
          <div className="card flex items-center gap-3" style={{ padding: '0.75rem 1.25rem', marginBottom: 0 }}>
            <div style={{ backgroundColor: '#dcfce7', color: '#15803d', padding: '0.5rem', borderRadius: '8px' }}>
              <Users size={18} />
            </div>
            <div>
              <p style={{ color: 'var(--text-light)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.025em' }}>Students</p>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold' }}>{stats.totalStudents}</h3>
            </div>
          </div>
          
          <div className="card flex items-center gap-3" style={{ padding: '0.75rem 1.25rem', marginBottom: 0 }}>
            <div style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '0.5rem', borderRadius: '8px' }}>
              <Briefcase size={18} />
            </div>
            <div>
              <p style={{ color: 'var(--text-light)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.025em' }}>Jobs</p>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold' }}>{stats.activeJobs}</h3>
            </div>
          </div>
          
          <div className="card flex items-center gap-3" style={{ padding: '0.75rem 1.25rem', marginBottom: 0 }}>
            <div style={{ backgroundColor: '#f3e8ff', color: '#7e22ce', padding: '0.5rem', borderRadius: '8px' }}>
              <Mail size={18} />
            </div>
            <div>
              <p style={{ color: 'var(--text-light)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.025em' }}>Apps</p>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold' }}>{stats.totalApplications}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-4 mb-6 border-b border-gray-200">
        <Link to="/admin/hrs" className={`pb-2 px-1 font-medium transition-colors ${activeTab === 'hrs' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}>Recruiters</Link>
        <Link to="/admin/students" className={`pb-2 px-1 font-medium transition-colors ${activeTab === 'students' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}>Job Seekers</Link>
        <Link to="/admin/jobs" className={`pb-2 px-1 font-medium transition-colors ${activeTab === 'jobs' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}>All Jobs</Link>
        <Link to="/admin/apps" className={`pb-2 px-1 font-medium transition-colors ${activeTab === 'apps' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}>Applications</Link>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {activeTab === 'hrs' && (
          <div>
            <div className="flex justify-between items-center p-4 border-b border-gray-100">
              <h2 style={{ fontSize: '1.125rem', fontWeight: '600' }}>Recruiter Management</h2>
              <button onClick={() => setShowHrModal(true)} className="btn btn-primary btn-sm flex items-center gap-2">
                <Plus size={16} /> New HR
              </button>
            </div>
            <div className="card-table-container">
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th className="table-th text-left">Recruiter</th>
                    <th className="table-th text-left">Status</th>
                    <th className="table-th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {hrs.map(hr => (
                    <tr key={hr.id}>
                      <td className="p-4">
                        <span className="table-cell-title">{hr.name}</span>
                        <span className="table-cell-sub">{hr.email}</span>
                      </td>
                      <td className="p-4">
                        <span onClick={() => handleToggleStatus(hr.id)} className={`badge cursor-pointer ${hr.isActive ? 'badge-green' : 'badge-gray'}`}>
                          {hr.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button onClick={() => handleDeleteUser(hr.id, 'Recruiter')} className="text-red-500 hover:text-red-700">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'students' && (
          <div>
            <div className="p-4 border-b border-gray-100">
              <h2 style={{ fontSize: '1.125rem', fontWeight: '600' }}>Job Seeker Management</h2>
            </div>
            <div className="card-table-container">
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th className="table-th text-left">Candidate</th>
                    <th className="table-th text-left">Status</th>
                    <th className="table-th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(student => (
                    <tr key={student.id}>
                      <td className="p-4">
                        <span className="table-cell-title">{student.name}</span>
                        <span className="table-cell-sub">{student.email}</span>
                      </td>
                      <td className="p-4">
                        <span onClick={() => handleToggleStatus(student.id)} className={`badge cursor-pointer ${student.isActive ? 'badge-green' : 'badge-gray'}`}>
                          {student.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button onClick={() => handleDeleteUser(student.id, 'Job Seeker')} className="text-red-500 hover:text-red-700">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'jobs' && (
          <div>
            <div className="flex justify-between items-center p-4 border-b border-gray-100">
              <h2 style={{ fontSize: '1.125rem', fontWeight: '600' }}>Global Job Monitoring</h2>
              <button onClick={() => setShowJobModal(true)} className="btn btn-primary btn-sm flex items-center gap-2">
                <Plus size={16} /> Post Job as Admin
              </button>
            </div>
            <div className="card-table-container">
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th className="table-th text-left">Job Info</th>
                    <th className="table-th text-left">Posted By</th>
                    <th className="table-th text-left">Expiry Status</th>
                    <th className="table-th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map(job => (
                    <tr key={job.id}>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {job.imageUrl ? (
                            <img src={import.meta.env.PROD ? job.imageUrl : `http://localhost:5000${job.imageUrl}`} alt="" className="table-img" />
                          ) : (
                            <div className="table-img flex items-center justify-center bg-gray-100 text-gray-400">
                              <Briefcase size={20} />
                            </div>
                          )}
                          <div>
                            <span className="table-cell-title">{job.title}</span>
                            <span className="table-cell-sub">{job.company}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="table-cell-title">{job.postedByRef?.name || 'Admin'}</span>
                        <span className="table-cell-sub">{job.postedByRef?.email || 'System'}</span>
                      </td>
                      <td className="p-4">
                        {new Date(job.expiresAt) < new Date() ? (
                          <span className="badge badge-red">Expired</span>
                        ) : (
                          <span className="badge badge-green">Active</span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <button onClick={() => handleDeleteJob(job.id)} className="text-red-500 hover:text-red-700 transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'apps' && (
          <div>
            <div className="p-4 border-b border-gray-100">
              <h2 style={{ fontSize: '1.125rem', fontWeight: '600' }}>Platform Applications</h2>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ backgroundColor: '#f9fafb' }}>
                <tr>
                  <th className="table-th text-left">Applicant</th>
                  <th className="table-th text-left">Job / Company</th>
                  <th className="table-th text-left">Resume</th>
                  <th className="table-th text-left">Status</th>
                  <th className="table-th text-right">Decision</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(app => (
                  <tr key={app.id} className="border-b border-gray-100">
                    <td className="p-4">
                      <div className="font-medium">{app.applicant?.name}</div>
                      <div className="text-xs text-gray-500">{app.applicant?.email}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm font-medium">{app.Job?.title}</div>
                      <div className="text-xs text-gray-500">{app.Job?.company}</div>
                    </td>
                    <td className="p-4">
                      {app.resumeUrl ? (
                        <a href={app.resumeUrl.startsWith('http') ? app.resumeUrl : (import.meta.env.PROD ? app.resumeUrl : `http://localhost:5000${app.resumeUrl}`)} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm text-xs py-1">View PDF</a>
                      ) : <span className="text-xs text-gray-400">None</span>}
                    </td>
                    <td className="p-4">
                      <span className={`badge ${app.status === 'Shortlisted' ? 'badge-green' : app.status === 'Rejected' ? 'badge-red' : 'badge-blue'}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex gap-2 justify-end">
                        <button 
                          onClick={() => handleUpdateStatus(app.id, 'Shortlisted')}
                          className="text-green-600 hover:text-green-800 transition-colors"
                          title="Shortlist Candidate"
                        >
                          <CheckCircle size={20} />
                        </button>
                        <button 
                          onClick={() => handleUpdateStatus(app.id, 'Rejected')}
                          className="text-red-600 hover:text-red-800 transition-colors"
                          title="Reject Candidate"
                        >
                          <XCircle size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* HR Modal */}
      {showHrModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1.5rem' }}>Create Recruiter Account</h2>
            <form onSubmit={handleCreateHr}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-control" required 
                  value={hrData.name} onChange={e => setHrData({...hrData, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="form-control" required 
                  value={hrData.email} onChange={e => setHrData({...hrData, email: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input type="password" className="form-control" required 
                  value={hrData.password} onChange={e => setHrData({...hrData, password: e.target.value})} />
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button type="button" onClick={() => setShowHrModal(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Create Account</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Job Modal */}
      {showJobModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: '100%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1.5rem' }}>Post New Job (as Admin)</h2>
            <form onSubmit={handleCreateJob}>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Job Title</label>
                  <input type="text" className="form-control" required 
                    value={jobData.title} onChange={e => setJobData({...jobData, title: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <input type="text" className="form-control" required 
                    value={jobData.company} onChange={e => setJobData({...jobData, company: e.target.value})} />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input type="text" className="form-control" required 
                    value={jobData.location} onChange={e => setJobData({...jobData, location: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Salary (Optional)</label>
                  <input type="text" className="form-control" 
                    value={jobData.salary} onChange={e => setJobData({...jobData, salary: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows="3" required 
                  value={jobData.description} onChange={e => setJobData({...jobData, description: e.target.value})}></textarea>
              </div>
              <div className="form-group">
                <label className="form-label">Required Skills</label>
                <input type="text" className="form-control" required 
                  value={jobData.skills} onChange={e => setJobData({...jobData, skills: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Eligibility</label>
                <input type="text" className="form-control" required 
                  value={jobData.eligibility} onChange={e => setJobData({...jobData, eligibility: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Expiry Date</label>
                <input type="datetime-local" className="form-control" required 
                  value={jobData.expiresAt} onChange={e => setJobData({...jobData, expiresAt: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Job Photo / Logo</label>
                <input type="file" className="form-control" accept="image/*"
                  onChange={e => setJobImage(e.target.files[0])} />
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button type="button" onClick={() => setShowJobModal(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Post Job</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
