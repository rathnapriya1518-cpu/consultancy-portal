import { Link } from 'react-router-dom';
import { Briefcase, Users, ArrowRight, ShieldCheck, Zap, Globe } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="landing-container" style={{ backgroundColor: '#fff', minHeight: '100vh' }}>
      {/* Hero Section */}
      <header style={{ 
        padding: '6rem 2rem', 
        textAlign: 'center', 
        background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
        borderBottom: '1px solid #e2e8f0'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            backgroundColor: '#fff', 
            padding: '0.5rem 1rem', 
            borderRadius: '100px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
            marginBottom: '2rem',
            fontSize: '0.875rem',
            fontWeight: '600',
            color: 'var(--primary-color)'
          }}>
            <Zap size={16} fill="var(--primary-color)" /> Next-Gen Recruitment Platform
          </div>
          <h1 style={{ fontSize: '4rem', fontWeight: '800', lineHeight: '1.1', marginBottom: '1.5rem', color: '#1e293b' }}>
            Connect with your <span style={{ color: 'var(--accent-color)' }}>Future</span> today.
          </h1>
          <p style={{ fontSize: '1.25rem', color: '#64748b', marginBottom: '3rem', lineHeight: '1.6' }}>
            The most advanced consultancy portal for elite companies and top-tier talent. 
            Seamless job posting, intelligent tracking, and instant career growth.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/login" className="btn btn-accent btn-lg flex items-center gap-2" style={{ padding: '1rem 2.5rem', fontSize: '1.125rem' }}>
              Find Your Dream Job <ArrowRight size={20} />
            </Link>
            <Link to="/login" className="btn btn-primary btn-lg flex items-center gap-2" style={{ padding: '1rem 2.5rem', fontSize: '1.125rem' }}>
              Hire Top Talent <Briefcase size={20} />
            </Link>
          </div>
        </div>
      </header>

      {/* Role Selection Section */}
      <section style={{ padding: '5rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: '700', marginBottom: '4rem' }}>Choose Your Path</h2>
        <div className="grid md:grid-cols-2 gap-8">
          {/* Recruiter Portal Card */}
          <div className="card hover:shadow-2xl transition-all" style={{ padding: '3rem', border: '2px solid transparent', cursor: 'pointer' }} 
               onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary-color)'}
               onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}>
            <div style={{ backgroundColor: '#eff6ff', color: 'var(--primary-color)', width: '60px', height: '60px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem' }}>
              <Users size={32} />
            </div>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', marginBottom: '1rem' }}>For Recruiters</h3>
            <p style={{ color: '#64748b', marginBottom: '2rem', fontSize: '1.125rem' }}>
              Access our specialized HR portal to post job vacancies, manage candidates, and streamline your entire hiring workflow.
            </p>
            <ul style={{ marginBottom: '2.5rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <li className="flex items-center gap-2"><ShieldCheck size={18} className="text-green-500" /> Professional Dashboard</li>
              <li className="flex items-center gap-2"><ShieldCheck size={18} className="text-green-500" /> Automated Applicant Sorting</li>
              <li className="flex items-center gap-2"><ShieldCheck size={18} className="text-green-500" /> Real-time Status Updates</li>
            </ul>
            <Link to="/login" className="btn btn-primary w-full py-4">Enter Recruiter Portal</Link>
          </div>

          {/* Job Seeker Card */}
          <div className="card hover:shadow-2xl transition-all" style={{ padding: '3rem', border: '2px solid transparent', cursor: 'pointer' }}
               onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-color)'}
               onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}>
            <div style={{ backgroundColor: '#ecfdf5', color: 'var(--accent-color)', width: '60px', height: '60px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem' }}>
              <Briefcase size={32} />
            </div>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', marginBottom: '1rem' }}>For Job Seekers</h3>
            <p style={{ color: '#64748b', marginBottom: '2rem', fontSize: '1.125rem' }}>
              Discover opportunities that match your expertise. Build a profile, upload your resume, and apply to top companies in seconds.
            </p>
            <ul style={{ marginBottom: '2.5rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <li className="flex items-center gap-2"><ShieldCheck size={18} className="text-green-500" /> Personalized Job Alerts</li>
              <li className="flex items-center gap-2"><ShieldCheck size={18} className="text-green-500" /> One-Click Applications</li>
              <li className="flex items-center gap-2"><ShieldCheck size={18} className="text-green-500" /> Profile Visibility</li>
            </ul>
            <Link to="/login" className="btn btn-accent w-full py-4">Explore Jobs</Link>
          </div>
        </div>
      </section>

      {/* Trust Stats */}
      <section style={{ backgroundColor: '#1e293b', color: '#fff', padding: '5rem 2rem' }}>
        <div className="grid md:grid-cols-3 gap-8 max-w-1000 mx-auto text-center">
          <div>
            <h4 style={{ fontSize: '3rem', fontWeight: '800' }}>500+</h4>
            <p style={{ color: '#94a3b8' }}>Partner Companies</p>
          </div>
          <div>
            <h4 style={{ fontSize: '3rem', fontWeight: '800' }}>10k+</h4>
            <p style={{ color: '#94a3b8' }}>Active Vacancies</p>
          </div>
          <div>
            <h4 style={{ fontSize: '3rem', fontWeight: '800' }}>24/7</h4>
            <p style={{ color: '#94a3b8' }}>Expert Support</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
