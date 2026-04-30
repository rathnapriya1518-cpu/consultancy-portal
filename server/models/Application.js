const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Application = sequelize.define('Application', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  jobId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  applicantId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  resumeUrl: {
    type: DataTypes.STRING
  },
  status: {
    type: DataTypes.ENUM('Pending', 'Shortlisted', 'Rejected', 'Accepted'),
    defaultValue: 'Pending'
  }
});

const Job = require('./Job');
const User = require('./User');

Application.belongsTo(Job, { foreignKey: 'jobId' });
Application.belongsTo(User, { as: 'applicant', foreignKey: 'applicantId' });

module.exports = Application;
