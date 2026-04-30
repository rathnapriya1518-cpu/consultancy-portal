const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

// Multer Config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

const { Op } = require('sequelize');
const User = require('../models/User');

// @desc    Get all active jobs (for everyone, but students only see this)
// @route   GET /api/jobs
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.findAll({
      where: {
        expiresAt: { [Op.gt]: new Date() }
      },
      include: [{ model: User, as: 'postedByRef', attributes: ['name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get HR's own jobs
// @route   GET /api/jobs/my-jobs
router.get('/my-jobs', protect, authorize('hr', 'admin'), async (req, res) => {
  try {
    const jobs = await Job.findAll({
      where: { postedBy: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a new job
// @route   POST /api/jobs
router.post('/', protect, authorize('hr', 'admin'), upload.single('image'), async (req, res) => {
  const { title, company, description, skills, location, salary, eligibility, expiresAt } = req.body;

  try {
    const jobData = {
      title,
      company,
      description,
      skills,
      location,
      salary,
      eligibility,
      expiresAt,
      postedBy: req.user.id,
    };

    if (req.file) {
      jobData.imageUrl = `/uploads/${req.file.filename}`;
    }

    const createdJob = await Job.create(jobData);
    res.status(201).json(createdJob);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Update a job
// @route   PUT /api/jobs/:id
router.put('/:id', protect, authorize('hr', 'admin'), async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Ensure HR owns the job. Admin can update any.
    if (req.user.role === 'hr' && job.postedBy !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    job.title = req.body.title || job.title;
    job.company = req.body.company || job.company;
    job.description = req.body.description || job.description;
    job.skills = req.body.skills || job.skills;
    job.location = req.body.location || job.location;
    job.salary = req.body.salary || job.salary;
    job.eligibility = req.body.eligibility || job.eligibility;
    job.expiresAt = req.body.expiresAt || job.expiresAt;

    await job.save();
    res.json(job);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Delete a job
// @route   DELETE /api/jobs/:id
router.delete('/:id', protect, authorize('hr', 'admin'), async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // If HR, ensure they own the job. Admin can delete any.
    if (req.user.role === 'hr' && job.postedBy !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await job.destroy();
    res.json({ message: 'Job removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get job details
// @route   GET /api/jobs/:id
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id, {
        include: [{ model: User, as: 'postedByRef', attributes: ['name', 'email'] }]
    });
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
