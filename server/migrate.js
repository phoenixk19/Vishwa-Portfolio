// server/migrate.js — Run once to migrate existing DB data to new schema shape
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Portfolio from './models/Portfolio.js';

dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '../.env') });

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const portfolio = await Portfolio.findOne();
    if (!portfolio) {
      console.log('ℹ️  No portfolio found — run seed.js instead');
      return;
    }

    const raw = portfolio.toObject();
    const updates = {};

    // Migrate experience: flat array → { sectionLabel, sectionHeading, items }
    if (Array.isArray(raw.experience)) {
      updates.experience = {
        sectionLabel: '02 // CAREER PATH',
        sectionHeading: 'Experience <em>timeline.</em>',
        items: raw.experience,
      };
      console.log('✅ Migrated experience');
    }

    // Migrate projects: flat array → { sectionLabel, sectionHeading, sectionDescription, items }
    if (Array.isArray(raw.projects)) {
      updates.projects = {
        sectionLabel: '04 // SELECTED BUILDS',
        sectionHeading: 'Projects <em>in production.</em>',
        sectionDescription: 'A selection of projects demonstrating backend logic, serverless architecture, browser tooling and responsive systems.',
        items: raw.projects,
      };
      console.log('✅ Migrated projects');
    }

    // Add sectionLabel/sectionHeading to skills if missing
    if (!raw.skills?.sectionLabel) {
      updates['skills.sectionLabel'] = '03 // CAPABILITY MATRIX';
      updates['skills.sectionHeading'] = 'Technical <em>arsenal.</em>';
      console.log('✅ Migrated skills headings');
    }

    // Add sectionLabel/sectionHeading to education if missing
    if (!raw.education?.sectionLabel) {
      updates['education.sectionLabel'] = '05 // KNOWLEDGE BASE';
      updates['education.sectionHeading'] = 'Education & <em>certification.</em>';
      console.log('✅ Migrated education headings');
    }

    if (Object.keys(updates).length > 0) {
      await Portfolio.updateOne({}, { $set: updates });
      console.log('\n🎉 Migration complete!');
    } else {
      console.log('ℹ️  Nothing to migrate — already up to date');
    }
  } catch (err) {
    console.error('❌ Migration error:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

migrate();
