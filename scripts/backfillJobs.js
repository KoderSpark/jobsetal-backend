require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Job = require('../models/Job');

(async () => {
  try {
    await connectDB();

    const updates = {
      // defaults aligned with new schema fields
      $set: {
        category: 'Technology',
        workMode: 'on-site',
        numberOfOpenings: 1,
        requiredSkills: [],
        preferredSkills: [],
        experienceRequired: 'Not specified',
        educationRequirement: 'Not specified',
        employmentLevel: 'mid',
      },
    };

    const result = await Job.updateMany(
      {},
      updates,
      { strict: false }
    );

    console.log(`Backfill complete. Matched: ${result.matchedCount ?? result.nMatched}, Modified: ${result.modifiedCount ?? result.nModified}`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Backfill failed:', err);
    await mongoose.connection.close();
    process.exit(1);
  }
})();
