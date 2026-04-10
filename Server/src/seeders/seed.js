/**
 * Database seeder
 *
 * Inserts the 3 categories and 21 habits (7 per category).
 * Safe to run multiple times — uses findOrCreate so it never duplicates.
 *
 * Usage:
 *   npm run seed              # idempotent, skips existing rows
 *   npm run seed -- --force   # drops and recreates all category + habit rows
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const { sequelize, Category, Habit, ProgressLog, User } = require('../models');

// ── Seed data ─────────────────────────────────────────────────────────────────

const SEED_DATA = [
  {
    name: 'Mental',
    description: 'Sharpen your mind through reading, learning, and focused thinking.',
    icon: '🧠',
    color: 'blue',
    gradientFrom: 'from-blue-500',
    gradientTo: 'to-blue-700',
    habits: [
      {
        order: 1,
        name: 'Read a book',
        description: 'Set aside time to read any book — fiction, non-fiction, or self-development',
        icon: '📚',
        unit: 'minutes',
        defaultDuration: 30,
      },
      {
        order: 2,
        name: 'Journal thoughts',
        description: 'Write freely about your day, feelings, goals, or anything on your mind',
        icon: '✍️',
        unit: 'minutes',
        defaultDuration: 15,
      },
      {
        order: 3,
        name: 'Learn something new',
        description: 'Study a new skill, topic, or concept through courses, articles, or practice',
        icon: '💡',
        unit: 'minutes',
        defaultDuration: 45,
      },
      {
        order: 4,
        name: 'Practice focus (no distractions)',
        description: 'Work in deep, uninterrupted focus with all notifications off',
        icon: '🎯',
        unit: 'minutes',
        defaultDuration: 60,
      },
      {
        order: 5,
        name: 'Listen to educational content',
        description: 'Engage with podcasts, audiobooks, lectures, or documentaries',
        icon: '🎧',
        unit: 'minutes',
        defaultDuration: 30,
      },
      {
        order: 6,
        name: 'Write ideas',
        description: 'Brainstorm and capture ideas, plans, or creative thoughts in writing',
        icon: '🖊️',
        unit: 'minutes',
        defaultDuration: 20,
      },
      {
        order: 7,
        name: 'Solve problems/puzzles',
        description: 'Challenge your mind with logic puzzles, coding problems, or brain teasers',
        icon: '🧩',
        unit: 'minutes',
        defaultDuration: 20,
      },
    ],
  },
  {
    name: 'Spiritual',
    description: 'Nurture your soul through prayer, reflection, and connection with nature.',
    icon: '✨',
    color: 'purple',
    gradientFrom: 'from-purple-500',
    gradientTo: 'to-violet-700',
    habits: [
      {
        order: 1,
        name: 'Pray',
        description: 'Spend intentional, focused time in prayer and communion',
        icon: '🙏',
        unit: 'minutes',
        defaultDuration: 20,
      },
      {
        order: 2,
        name: 'Meditate',
        description: 'Sit in stillness — focus on your breath or a single point of awareness',
        icon: '🧘',
        unit: 'minutes',
        defaultDuration: 15,
      },
      {
        order: 3,
        name: 'Spend time in nature',
        description: 'Step outside and be present in a natural environment',
        icon: '🌿',
        unit: 'minutes',
        defaultDuration: 30,
      },
      {
        order: 4,
        name: 'Reflect on life',
        description: 'Pause and think deeply about your direction, values, and purpose',
        icon: '🌅',
        unit: 'minutes',
        defaultDuration: 15,
      },
      {
        order: 5,
        name: 'Practice gratitude',
        description: 'Identify and dwell on specific things you are grateful for today',
        icon: '🌟',
        unit: 'minutes',
        defaultDuration: 10,
      },
      {
        order: 6,
        name: 'Disconnect from technology',
        description: 'Put down all screens and devices for a set period of time',
        icon: '📵',
        unit: 'minutes',
        defaultDuration: 60,
      },
      {
        order: 7,
        name: 'Deep breathing exercises',
        description: 'Practice intentional breathwork — box breathing, 4-7-8, or diaphragmatic breathing',
        icon: '🌬️',
        unit: 'minutes',
        defaultDuration: 10,
      },
    ],
  },
  {
    name: 'Physical',
    description: 'Build a strong body through exercise, nutrition, and recovery.',
    icon: '💪',
    color: 'green',
    gradientFrom: 'from-green-500',
    gradientTo: 'to-emerald-600',
    habits: [
      {
        order: 1,
        name: 'Workout',
        description: 'Complete a structured training session — weights, HIIT, sport, or bodyweight',
        icon: '🏋️',
        unit: 'minutes',
        defaultDuration: 45,
      },
      {
        order: 2,
        name: 'Stretching',
        description: 'Stretch major muscle groups to improve flexibility and reduce tightness',
        icon: '🤸',
        unit: 'minutes',
        defaultDuration: 15,
      },
      {
        order: 3,
        name: 'Walk/run',
        description: 'Get moving outdoors or on a treadmill — any pace counts',
        icon: '🏃',
        unit: 'minutes',
        defaultDuration: 30,
      },
      {
        order: 4,
        name: 'Drink enough water',
        description: 'Hit your daily hydration target — aim for at least 8 glasses',
        icon: '💧',
        unit: 'glasses',
        defaultDuration: 8,
      },
      {
        order: 5,
        name: 'Track calories',
        description: 'Log your meals and monitor calorie and macro intake for the day',
        icon: '🥗',
        unit: 'calories',
        defaultDuration: 2000,
      },
      {
        order: 6,
        name: 'Sleep properly',
        description: 'Get a full, quality night of sleep — aim for 7–9 hours',
        icon: '😴',
        unit: 'hours',
        defaultDuration: 8,
      },
      {
        order: 7,
        name: 'Mobility exercises',
        description: 'Work on joint range of motion through targeted mobility drills or foam rolling',
        icon: '🦵',
        unit: 'minutes',
        defaultDuration: 20,
      },
    ],
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

const FORCE = process.argv.includes('--force');

function line(char = '─', len = 50) {
  return char.repeat(len);
}

async function clearExisting() {
  console.log('  Clearing existing habits and categories...');
  // Must delete habits first (FK constraint from habits → categories)
  await Habit.destroy({ where: {}, truncate: false });
  await Category.destroy({ where: {}, truncate: false });
  console.log('  Cleared.\n');
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function seed() {
  try {
    await sequelize.authenticate();
    console.log(line());
    console.log(' LifeSync Database Seeder');
    console.log(line());
    console.log(`  Mode  : ${FORCE ? 'FORCE (re-seed)' : 'safe (findOrCreate)'}`);
    console.log(`  DB    : ${process.env.DB_NAME || 'lifesync'}`);
    console.log(line());
    console.log();

    // Sync schema (non-destructive)
    await sequelize.sync({ force: false });

    if (FORCE) await clearExisting();

    // ── Seed categories + habits ────────────────────────────────────────

    const results = [];

    for (const catData of SEED_DATA) {
      const { habits: habitList, ...categoryFields } = catData;

      const [category, categoryCreated] = await Category.findOrCreate({
        where: { name: categoryFields.name },
        defaults: categoryFields,
      });

      const habitResults = [];

      for (const habitData of habitList) {
        const [habit, habitCreated] = await Habit.findOrCreate({
          where: { categoryId: category.id, name: habitData.name },
          defaults: { ...habitData, categoryId: category.id },
        });
        habitResults.push({ name: habit.name, created: habitCreated });
      }

      results.push({
        category: category.name,
        categoryCreated,
        icon: category.icon,
        habits: habitResults,
      });
    }

    // ── Print results ───────────────────────────────────────────────────

    console.log('Seed results:\n');
    for (const r of results) {
      const catStatus = r.categoryCreated ? '✚ created' : '✓ exists ';
      console.log(`  ${r.icon}  ${r.category.padEnd(10)}  [${catStatus}]`);
      for (const h of r.habits) {
        const hStatus = h.created ? '✚ created' : '· exists ';
        console.log(`        ${h.name.padEnd(32)}  ${hStatus}`);
      }
      console.log();
    }

    // ── Post-seed verification ──────────────────────────────────────────

    console.log(line('─', 50));
    console.log(' Verification\n');

    const categoryCount = await Category.count();
    const habitCount    = await Habit.count();
    const userCount     = await User.count();
    const logCount      = await ProgressLog.count();

    const categories = await Category.findAll({
      include: [{ model: Habit, as: 'habits' }],
      order: [['name', 'ASC']],
    });

    for (const cat of categories) {
      const count = cat.habits.length;
      const ok = count === 7 ? '✅' : '⚠️ ';
      console.log(`  ${ok}  ${cat.name.padEnd(10)}  ${count} habits`);
    }

    console.log();
    console.log(`  Categories  : ${categoryCount}`);
    console.log(`  Habits      : ${habitCount}  (expected 21)`);
    console.log(`  Users       : ${userCount}`);
    console.log(`  ProgressLogs: ${logCount}`);
    console.log();

    if (categoryCount === 3 && habitCount === 21) {
      console.log('✅ Seed complete — all 3 categories and 21 habits verified.\n');
    } else {
      console.warn(`⚠️  Unexpected counts. Run with --force to reseed.\n`);
    }

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:\n', error.message);
    if (process.env.NODE_ENV === 'development') console.error(error.stack);
    process.exit(1);
  }
}

seed();
