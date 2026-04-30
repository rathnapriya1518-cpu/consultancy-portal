import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import api from '../api';
import { Plus, Trash2, Edit2, Calendar, LayoutDashboard, Briefcase } from 'lucide-react';

const HRDashboard = () => {
  const location = useLocation();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewApplicantsJob, setViewApplicantsJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  
  const activeView = location.pathname.includes('/hr/my-jobs') ? 'jobs' : 'dashboard';

  const [formData, setFormData] = useState({
    title: '', company: '', description: '', skills: '', location: '', salary: '', eligibility: '', expiresAt: ''
  });
  const [image, setImage] = useState(null);

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const fetchMyJobs = async () => {
    try {
      const response = await api.get('/jobs/my-jobs');
      setJobs(response.data);
    } catch (error) {
      console.error('Failed to fetch jobs', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    if (image) data.append('image', image);

    try {
      await api.post('/jobs', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setShowModal(false);
      setImage(null);
      setFormData({ title: '', company: '', description: '', skills: '', location: '', salary: '', eligibility: '', expiresAt: '' });
      fetchMyJobs();
    } catch (error) {
      console.error('Failed to create job', error);
    }
  };

  const handleDeleteJob = async (id) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await api.delete(`/jobs/${id}`);
        fetchMyJobs();
      } catch (error) {
        console.error('Failed to delete job', error);
      }
    }
  };

  const fetchApplicants = async (jobId) => {
    try {
      const response = await api.get(`/applications/job/${jobId}`);
      setApplicants(response.data);
      setViewApplicantsJob(jobId);
    } catch (error) {
      console.error('Failed to fetch applicants', error);
    }
  };

  const handleUpdateStatus = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}/status`, { status });
      fetchApplicants(viewApplicantsJob);
    } catch (error) {
      console.error('Failed to update status', error);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Recruiter Dashboard</h1>
        <div className="flex gap-2">
          <Link to="/hr" className={`btn ${activeView === 'dashboard' ? 'btn-primary' : 'btn-outline'} btn-sm`}>Overview</Link>
          <Link to="/hr/my-jobs" className={`btn ${activeView === 'jobs' ? 'btn-primary' : 'btn-outline'} btn-sm`}>My Postings</Link>
          <button onClick={() => setShowModal(true)} className="btn btn-primary btn-sm flex items-center gap-2 ml-4">
            <Plus size={16} /> Post Job
          </button>
        </div>
      </div>

      {activeView === 'dashboard' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="card">
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>Recruitment Stats</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-600 font-medium uppercase">Posted Jobs</p>
                <h4 className="text-2xl font-bold text-blue-900">{jobs.length}</h4>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-xs text-green-600 font-medium uppercase">Active Now</p>
                <h4 className="text-2xl font-bold text-green-900">{jobs.filter(j => new Date(j.expiresAt) > new Date()).length}</h4>
              </div>
            </div>
          </div>
          <div className="card">
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>Quick Actions</h3>
            <div className="flex flex-col gap-2">
              <button onClick={() => setShowModal(true)} className="btn btn-outline text-left">Create New Job Posting</button>
              <Link to="/hr/my-jobs" className="btn btn-outline text-left">Review Applicants</Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>
          ) : jobs.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-light)' }}>
              You haven't posted any jobs yet.
            </div>
          ) : (
            <div className="card-table-container">
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th className="table-th text-left">Job / Company</th>
                    <th className="table-th text-left">Expiry Status</th>
                    <th className="table-th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map(job => {
                    const isExpired = new Date(job.expiresAt) < new Date();
                    return (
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
                          <span className={`badge ${isExpired ? 'badge-red' : 'badge-green'}`}>
                            {isExpired ? 'Expired' : `Ends ${new Date(job.expiresAt).toLocaleDateString()}`}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex gap-2 justify-end">
                            <button onClick={() => fetchApplicants(job.id)} className="btn btn-outline btn-sm">
                              Applicants
                            </button>
                            <button onClick={() => handleDeleteJob(job.id)} className="btn btn-danger btn-sm">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Post Job Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: '100%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1.5rem' }}>Post New Job</h2>
            <form onSubmit={handleCreateJob}>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Job Title</label>
                  <input type="text" className="form-control" required 
                    value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <input type="text" className="form-control" required 
                    value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input type="text" className="form-control" required 
                    value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Salary (Optional)</label>
                  <input type="text" className="form-control" 
                    value={formData.salary} onChange={e => setFormData({...formData, salary: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows="3" required 
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
              </div>
              <div className="form-group">
                <label className="form-label">Required Skills (Comma separated)</label>
                <input type="text" className="form-control" required 
                  value={formData.skills} onChange={e => setFormData({...formData, skills: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Eligibility Criteria</label>
                <input type="text" className="form-control" required 
                  value={formData.eligibility} onChange={e => setFormData({...formData, eligibility: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Expiry Date & Time (Job will auto-delete)</label>
                <input type="datetime-local" className="form-control" required 
                  value={formData.expiresAt} onChange={e => setFormData({...formData, expiresAt: e.target.value})} />
              </div>
              
              <div className="form-group">
                <label className="form-label">Job Photo / Company Logo</label>
                <input type="file" className="form-control" accept="image/*"
                  onChange={e => setImage(e.target.files[0])} />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '0.25rem' }}>Upload an image to make the job vacancy stand out.</p>
              </div>
              
              <div className="flex justify-end gap-2 mt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Post Job</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Applicants Modal */}
      {viewApplicantsJob && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="card" style={{ width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="flex justify-between items-center mb-4">
              <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Job Applicants</h2>
              <button onClick={() => setViewApplicantsJob(null)} className="btn btn-outline btn-sm">Close</button>
            </div>
            
            {applicants.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-light)' }}>No applications yet.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Applicant</th>
                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Resume</th>
                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Status</th>
                    <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applicants.map(app => (
                    <tr key={app.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '0.75rem' }}>
                        <div style={{ fontWeight: '500' }}>{app.applicant.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>{app.applicant.email}</div>
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {app.resumeUrl ? (
                          <a href={app.resumeUrl.startsWith('http') ? app.resumeUrl : (import.meta.env.PROD ? app.resumeUrl : `http://localhost:5000${app.resumeUrl}`)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">View Resume</a>
                        ) : 'No resume'}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <span className={`badge ${app.status === 'Shortlisted' ? 'badge-green' : app.status === 'Rejected' ? 'badge-red' : 'badge-blue'}`}>
                          {app.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                        <div className="flex gap-2 justify-end">
                          <button onClick={() => handleUpdateStatus(app.id, 'Shortlisted')} className="btn btn-green btn-sm" style={{ padding: '0.25rem 0.5rem' }}>Shortlist</button>
                          <button onClick={() => handleUpdateStatus(app.id, 'Rejected')} className="btn btn-danger btn-sm" style={{ padding: '0.25rem 0.5rem' }}>Reject</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default HRDashboard;
