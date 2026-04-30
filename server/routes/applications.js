const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// Multer Config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, 'resume-' + Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    const filetypes = /pdf|doc|docx/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (extname) {
      return cb(null, true);
    }
    cb(new Error('Only PDF and Word documents are allowed!'));
  }
});

// @desc    Apply for a job
// @route   POST /api/applications
router.post('/', protect, authorize('student'), upload.single('resume'), async (req, res) => {
  const { jobId } = req.body;

  if (!jobId) {
    return res.status(400).json({ message: 'Job ID is required' });
  }

  try {
    const job = await Job.findByPk(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const applicationExists = await Application.findOne({ 
        where: { jobId: jobId, applicantId: req.user.id } 
    });
    if (applicationExists) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    let resumeUrl = req.body.resumeUrl;
    if (req.file) {
      resumeUrl = `/uploads/${req.file.filename}`;
    } else if (!resumeUrl) {
      resumeUrl = req.user.profile?.resumeUrl;
    }

    if (!resumeUrl) {
        return res.status(400).json({ message: 'Please upload a resume' });
    }

    const createdApplication = await Application.create({
      jobId: jobId,
      applicantId: req.user.id,
      resumeUrl: resumeUrl,
      status: 'Pending'
    });

    res.status(201).json(createdApplication);
  } catch (error) {
    console.error('Application Error:', error);
    res.status(400).json({ message: error.message });
  }
});

// @desc    Get student's applications
// @route   GET /api/applications/my-applications
router.get('/my-applications', protect, authorize('student'), async (req, res) => {
  try {
    const applications = await Application.findAll({ 
        where: { applicantId: req.user.id },
        include: [{ model: Job, attributes: ['title', 'company'] }]
    });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all applications for a specific job (HR only)
// @route   GET /api/applications/job/:jobId
router.get('/job/:jobId', protect, authorize('hr'), async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.postedBy !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to view these applications' });
    }

    const applications = await Application.findAll({ 
        where: { jobId: req.params.jobId },
        include: [{ model: User, as: 'applicant', attributes: ['name', 'email', 'profile'] }]
    });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update application status (HR and Admin)
// @route   PUT /api/applications/:id/status
router.put('/:id/status', protect, authorize('hr', 'admin'), async (req, res) => {
  const { status } = req.body;
  try {
    const application = await Application.findByPk(req.params.id, {
        include: [{ model: Job }]
    });
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // HR can only update their own jobs. Admin can update any.
    if (req.user.role === 'hr' && application.Job.postedBy !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this application' });
    }

    application.status = status;
    await application.save();
    res.json(application);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
