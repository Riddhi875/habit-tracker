// Real Mongoose validation, no database connection needed (validate() runs locally).
const Habit = require('../models/Habit');

const validationError = async (data) => {
  try {
    await new Habit(data).validate();
    return null;
  } catch (err) {
    return err;
  }
};

describe('Habit model validation', () => {
  test('rejects a missing name', async () => {
    const err = await validationError({});
    expect(err.errors.name.message).toMatch(/required/i);
  });
  test('rejects a 1-character name', async () => {
    const err = await validationError({ name: 'a' });
    expect(err.errors.name.message).toMatch(/at least 2/i);
  });
  test('rejects a name over 60 characters', async () => {
    const err = await validationError({ name: 'x'.repeat(61) });
    expect(err.errors.name.message).toMatch(/60/);
  });
  test('trims whitespace and accepts a valid habit', async () => {
    expect(new Habit({ name: '  Read  ' }).name).toBe('Read');
    expect(await validationError({ name: 'Read' })).toBeNull();
  });
  test('rejects malformed completion dates', async () => {
    const err = await validationError({ name: 'Read', completions: ['2026-02-31'] });
    expect(err.errors.completions.message).toMatch(/valid/i);
  });
});
