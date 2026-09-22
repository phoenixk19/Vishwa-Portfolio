// server/seed.js — Run once to create admin user and seed portfolio data
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Admin from './models/Admin.js';
import Portfolio from './models/Portfolio.js';

dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '../.env') });

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Create admin user
    const existingAdmin = await Admin.findOne({ username: process.env.ADMIN_USERNAME });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
      const securityAnswerHash = process.env.ADMIN_SECURITY_ANSWER
        ? await bcrypt.hash((process.env.ADMIN_SECURITY_ANSWER || '').trim().toLowerCase(), 12)
        : '';
      await Admin.create({
        username: process.env.ADMIN_USERNAME,
        passwordHash,
        securityQuestion: process.env.ADMIN_SECURITY_QUESTION || 'What is your favorite project codename?',
        securityAnswerHash,
      });
      console.log(`✅ Admin user created: ${process.env.ADMIN_USERNAME}`);
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    // Create portfolio with defaults if none exists
    const existingPortfolio = await Portfolio.findOne();
    if (!existingPortfolio) {
      await Portfolio.create({});
      console.log('✅ Portfolio seeded with default content');
    } else {
      console.log('ℹ️  Portfolio already exists');
    }

    console.log('\n🎉 Seed complete!');
    console.log(`   Admin login: ${process.env.ADMIN_USERNAME}`);
    console.log('   Visit http://localhost:5173/admin to login\n');
  } catch (err) {
    console.error('❌ Seed error:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
