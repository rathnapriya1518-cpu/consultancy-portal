const cron = require('node-cron');
const Job = require('../models/Job');

const initScheduler = () => {
  // Run every hour to double check and potentially clean up
  // Though MongoDB TTL index handles this automatically, this is a good backup
  // and follows the user requirement for a "backend scheduler".
  cron.schedule('0 * * * *', async () => {
    console.log('Running job cleanup scheduler...');
    try {
      const { Op } = require('sequelize');
      const deletedCount = await Job.destroy({ 
        where: { expiresAt: { [Op.lt]: new Date() } } 
      });
      if (deletedCount > 0) {
        console.log(`Deleted ${deletedCount} expired jobs.`);
      }
    } catch (error) {
      console.error('Scheduler error:', error);
    }
  });
};

module.exports = initScheduler;
