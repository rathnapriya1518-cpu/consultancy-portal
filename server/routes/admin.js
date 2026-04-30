const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const Application = require('../models/Application');
const { Op } = require('sequelize');

// All routes in this file are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

// @desc    Get stats for dashboard
// @route   GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const totalHRs = await User.count({ where: { role: 'hr' } });
    const totalStudents = await User.count({ where: { role: 'student' } });
    const activeJobs = await Job.count({ where: { expiresAt: { [Op.gt]: new Date() } } });
    const totalApplications = await Application.count();

    res.json({
      totalHRs,
      totalStudents,
      activeJobs,
      totalApplications
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all student accounts
// @route   GET /api/admin/students
router.get('/students', async (req, res) => {
  try {
    const students = await User.findAll({ 
      where: { role: 'student' },
      attributes: { exclude: ['password'] }
    });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete a user account
// @route   DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // If user is HR, delete their jobs
    if (user.role === 'hr') {
        await Job.destroy({ where: { postedBy: req.params.id } });
    }
    
    // If user is student, delete their applications
    if (user.role === 'student') {
        await Application.destroy({ where: { applicantId: req.params.id } });
    }

    await user.destroy();
    res.json({ message: 'User and related data removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Toggle user status (Active/Inactive)
// @route   PUT /api/admin/users/:id/toggle-status
router.put('/users/:id/toggle-status', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User status changed to ${user.isActive ? 'Active' : 'Inactive'}`, isActive: user.isActive });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all applications
// @route   GET /api/admin/applications
router.get('/applications', async (req, res) => {
  try {
    const applications = await Application.findAll({
        include: [
            { model: Job, attributes: ['title', 'company'] },
            { model: User, as: 'applicant', attributes: ['name', 'email'] }
        ]
    });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all HR accounts
// @route   GET /api/admin/hrs
router.get('/hrs', async (req, res) => {
  try {
    const hrs = await User.findAll({ 
      where: { role: 'hr' },
      attributes: { exclude: ['password'] }
    });
    res.json(hrs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create an HR account
// @route   POST /api/admin/hrs
router.post('/hrs', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hrUser = await User.create({
      name,
      email,
      password,
      role: 'hr'
    });

    res.status(201).json({
      id: hrUser.id,
      name: hrUser.name,
      email: hrUser.email,
      role: hrUser.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update an HR account
// @route   PUT /api/admin/hrs/:id
router.put('/hrs/:id', async (req, res) => {
  try {
    const hr = await User.findByPk(req.params.id);

    if (!hr || hr.role !== 'hr') {
      return res.status(404).json({ message: 'HR account not found' });
    }

    hr.name = req.body.name || hr.name;
    hr.email = req.body.email || hr.email;
    if (req.body.password) {
      hr.password = req.body.password;
    }

    await hr.save();
    res.json({
      id: hr.id,
      name: hr.name,
      email: hr.email,
      role: hr.role
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Delete an HR account
// @route   DELETE /api/admin/hrs/:id
router.delete('/hrs/:id', async (req, res) => {
  try {
    const hr = await User.findByPk(req.params.id);

    if (!hr || hr.role !== 'hr') {
      return res.status(404).json({ message: 'HR account not found' });
    }

    // Delete their jobs
    await Job.destroy({ where: { postedBy: req.params.id } });
    await hr.destroy();
    
    res.json({ message: 'HR account and their jobs removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all jobs (Admin can see all)
// @route   GET /api/admin/jobs
router.get('/jobs', async (req, res) => {
  try {
    const jobs = await Job.findAll({
        include: [{ model: User, as: 'postedByRef', attributes: ['name', 'email'] }]
    });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
