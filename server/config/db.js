const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

let sequelize;

const dbUrl = process.env.POSTGRES_URL || process.env.DATABASE_URL;

if (dbUrl) {
  // Use Vercel Postgres or Neon if available in the cloud environment
  sequelize = new Sequelize(dbUrl, {
    dialect: 'postgres',
    dialectModule: require('pg'),
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  });
} else {
  // Local SQLite fallback (what you are using now on your PC)
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '../data/database.sqlite'),
    logging: false
  });
}

module.exports = sequelize;
