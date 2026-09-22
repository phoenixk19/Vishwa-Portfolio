import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Portfolio from './models/Portfolio.js';

dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '../.env') });

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const portfolios = await Portfolio.find();
    if (!portfolios.length) {
      console.log('No portfolio documents found. Exiting.');
      await mongoose.disconnect();
      return;
    }

    const categories = ['frontend', 'backend', 'database', 'languages'];
    let modifiedCount = 0;

    for (const p of portfolios) {
      let modified = false;
      if (!p.skills) continue;
      for (const cat of categories) {
        const arr = p.skills[cat];
        if (!Array.isArray(arr)) continue;
        const newArr = arr.map(item => {
          if (typeof item === 'string') {
            modified = true;
            return { name: item, value: 50 };
          }
          if (typeof item === 'number') {
            modified = true;
            return { name: '(unnamed skill)', value: item };
          }
          // already object — ensure it has name and value
          if (typeof item === 'object') {
            if (!('name' in item) || !('value' in item)) {
              modified = true;
              return { name: item.name || '(unnamed skill)', value: item.value || 50 };
            }
            if (String(item.name || '').trim() === '') {
              modified = true;
              return { ...item, name: '(unnamed skill)' };
            }
          }
          return item;
        });
        p.skills[cat] = newArr;
      }
      if (modified) {
        await p.save();
        modifiedCount += 1;
        console.log(`Updated portfolio ${p._id}`);
      }
    }

    console.log(`Migration complete — modified ${modifiedCount} document(s).`);
    await mongoose.disconnect();
  } catch (err) {
    console.error('Migration error:', err);
    try { await mongoose.disconnect(); } catch {}
    process.exit(1);
  }
})();
