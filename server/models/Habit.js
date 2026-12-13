const mongoose = require('mongoose');
const { isValidKey } = require('../utils/dates');

const habitSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Habit name is required'],
      trim: true,
      minlength: [2, 'Habit name must be at least 2 characters'],
      maxlength: [60, 'Habit name must be 60 characters or fewer'],
    },
    // Days the habit was completed, stored as 'YYYY-MM-DD' strings.
    completions: {
      type: [String],
      default: [],
      validate: {
        validator: (dates) => dates.every(isValidKey),
        message: 'Completions must be valid YYYY-MM-DD dates',
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Habit', habitSchema);
