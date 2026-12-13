// API tests with the Habit model mocked, so they run without MongoDB.
jest.mock('../models/Habit', () => ({
  find: jest.fn(),
  findById: jest.fn(),
  findByIdAndDelete: jest.fn(),
  create: jest.fn(),
}));

const request = require('supertest');
const Habit = require('../models/Habit');
const app = require('../app');

const fakeHabit = (completions = []) => {
  const habit = { _id: 'abc123', name: 'Read', completions };
  habit.toObject = () => ({ _id: habit._id, name: habit.name, completions: habit.completions });
  habit.save = jest.fn().mockResolvedValue(habit);
  return habit;
};

beforeEach(() => jest.clearAllMocks());

describe('GET /api/habits', () => {
  test('returns habits with computed streak', async () => {
    const habit = fakeHabit(['2026-12-13', '2026-12-12']);
    Habit.find.mockReturnValue({ sort: () => Promise.resolve([habit]) });

    const res = await request(app).get('/api/habits?today=2026-12-13');
    expect(res.status).toBe(200);
    expect(res.body[0]).toMatchObject({ name: 'Read', streak: 2 });
  });
});

describe('POST /api/habits', () => {
  test('creates a habit', async () => {
    Habit.create.mockResolvedValue(fakeHabit());
    const res = await request(app).post('/api/habits').send({ name: 'Read' });
    expect(res.status).toBe(201);
    expect(res.body.streak).toBe(0);
  });
  test('maps a Mongoose ValidationError to 400 with a readable message', async () => {
    Habit.create.mockRejectedValue({
      name: 'ValidationError',
      errors: { name: { message: 'Habit name is required' } },
    });
    const res = await request(app).post('/api/habits').send({});
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Habit name is required');
  });
  test('rejects malformed JSON with 400', async () => {
    const res = await request(app)
      .post('/api/habits')
      .set('Content-Type', 'application/json')
      .send('{bad json');
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/json/i);
  });
});

describe('POST /api/habits/:id/toggle', () => {
  test('adds a date that is not yet completed', async () => {
    const habit = fakeHabit([]);
    Habit.findById.mockResolvedValue(habit);
    const res = await request(app)
      .post('/api/habits/abc123/toggle?today=2026-12-13')
      .send({ date: '2026-12-13' });
    expect(res.status).toBe(200);
    expect(habit.save).toHaveBeenCalled();
    expect(res.body.completions).toContain('2026-12-13');
    expect(res.body.streak).toBe(1);
  });
  test('removes a date that is already completed', async () => {
    const habit = fakeHabit(['2026-12-13']);
    Habit.findById.mockResolvedValue(habit);
    const res = await request(app)
      .post('/api/habits/abc123/toggle?today=2026-12-13')
      .send({ date: '2026-12-13' });
    expect(res.body.completions).toEqual([]);
    expect(res.body.streak).toBe(0);
  });
  test('rejects an invalid date before touching the database', async () => {
    const res = await request(app).post('/api/habits/abc123/toggle').send({ date: '2026-02-31' });
    expect(res.status).toBe(400);
    expect(Habit.findById).not.toHaveBeenCalled();
  });
  test('rejects a future date', async () => {
    const res = await request(app)
      .post('/api/habits/abc123/toggle?today=2026-12-13')
      .send({ date: '2026-12-20' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/future/i);
  });
  test('returns 404 for an unknown habit', async () => {
    Habit.findById.mockResolvedValue(null);
    const res = await request(app).post('/api/habits/abc123/toggle').send({});
    expect(res.status).toBe(404);
  });
  test('maps a CastError (bad ObjectId) to 400', async () => {
    Habit.findById.mockRejectedValue({ name: 'CastError' });
    const res = await request(app).post('/api/habits/badid/toggle').send({});
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid ID');
  });
});

describe('DELETE /api/habits/:id', () => {
  test('deletes an existing habit', async () => {
    Habit.findByIdAndDelete.mockResolvedValue(fakeHabit());
    const res = await request(app).delete('/api/habits/abc123');
    expect(res.status).toBe(200);
  });
  test('returns 404 when the habit does not exist', async () => {
    Habit.findByIdAndDelete.mockResolvedValue(null);
    const res = await request(app).delete('/api/habits/abc123');
    expect(res.status).toBe(404);
  });
});

describe('GET /api/habits/analytics/weekly', () => {
  test('returns 7 days oldest to newest with completion counts', async () => {
    Habit.find.mockResolvedValue([
      fakeHabit(['2026-12-13', '2026-12-12']),
      fakeHabit(['2026-12-13']),
    ]);
    const res = await request(app).get('/api/habits/analytics/weekly?today=2026-12-13');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(7);
    expect(res.body[0].date).toBe('2026-12-07');
    expect(res.body[6]).toEqual({ date: '2026-12-13', completed: 2, total: 2 });
    expect(res.body[5]).toEqual({ date: '2026-12-12', completed: 1, total: 2 });
  });
  test('is not swallowed by the /:id routes', async () => {
    Habit.find.mockResolvedValue([]);
    const res = await request(app).get('/api/habits/analytics/weekly');
    expect(res.status).toBe(200);
    expect(Habit.findById).not.toHaveBeenCalled();
  });
});

describe('unknown routes', () => {
  test('return a JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/not found/i);
  });
});
