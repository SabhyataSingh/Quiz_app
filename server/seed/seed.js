// Seeds MongoDB with the question bank that used to live inline in the
// original vanilla-JS script.js. Run with: npm run seed (from /server)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Question = require('../models/Question');

async function seed() {
  await connectDB();

  const dataPath = path.join(__dirname, 'questions_seed.json');
  const raw = fs.readFileSync(dataPath, 'utf8');
  const questions = JSON.parse(raw).map((q) => ({ ...q, source: 'seed' }));

  const existing = await Question.countDocuments({ source: 'seed' });
  if (existing > 0) {
    console.log(`Found ${existing} existing seeded questions — removing them before reseeding.`);
    await Question.deleteMany({ source: 'seed' });
  }

  const inserted = await Question.insertMany(questions);
  console.log(`Seeded ${inserted.length} questions.`);

  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
