const Habit = require('../models/Habit');
const { calcStreak } = require('../utils/streak');
const { isValidKey, shiftKey, resolveToday } = require('../utils/dates');

// Shape returned to the client: the habit plus its computed streak.
const present = (habit, today) => ({
  ...habit.toObject(),
  streak: calcStreak(habit.completions, today),
});

// GET /api/habits?today=YYYY-MM-DD
exports.list = async (req, res, next) => {
  try {
    const today = resolveToday(req);
    const habits = await Habit.find().sort('-createdAt');
    res.json(habits.map((h) => present(h, today)));
  } catch (err) {
    next(err);
  }
};

// POST /api/habits  { name }
exports.create = async (req, res, next) => {
  try {
    const habit = await Habit.create({ name: req.body.name });
    res.status(201).json(present(habit, resolveToday(req)));
  } catch (err) {
    next(err);
  }
};

// DELETE /api/habits/:id
exports.remove = async (req, res, next) => {
  try {
    const habit = await Habit.findByIdAndDelete(req.params.id);
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    res.json({ message: 'Habit deleted' });
  } catch (err) {
    next(err);
  }
};

// POST /api/habits/:id/toggle  { date: 'YYYY-MM-DD' }
// Adds the date if missing, removes it if present.
exports.toggle = async (req, res, next) => {
  try {
    const today = resolveToday(req);
    const date = req.body.date || today;

    if (!isValidKey(date)) {
      return res.status(400).json({ message: 'Date must be a valid YYYY-MM-DD value' });
    }
    // Allow one day of slack for users whose timezone is ahead of the server.
    if (date > shiftKey(today, 1)) {
      return res.status(400).json({ message: 'Cannot check in for a future date' });
    }

    const habit = await Habit.findById(req.params.id);
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    habit.completions = habit.completions.includes(date)
      ? habit.completions.filter((d) => d !== date)
      : [...habit.completions, date];
    await habit.save();

    res.json(present(habit, today));
  } catch (err) {
    next(err);
  }
};

// GET /api/habits/analytics/weekly?today=YYYY-MM-DD
// For each of the last 7 days: how many habits were completed out of how many exist.
exports.weekly = async (req, res, next) => {
  try {
    const today = resolveToday(req);
    const habits = await Habit.find();
    const days = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = shiftKey(today, -offset);
      days.push({
        date,
        completed: habits.filter((h) => h.completions.includes(date)).length,
        total: habits.length,
      });
    }
    res.json(days);
  } catch (err) {
    next(err);
  }
};
