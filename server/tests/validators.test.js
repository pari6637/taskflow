import test from 'node:test';
import assert from 'node:assert/strict';
import { registerSchema, loginSchema } from '../src/validators/auth.validator.js';
import { createBoardSchema } from '../src/validators/board.validator.js';
import { createTaskSchema, moveTaskSchema } from '../src/validators/task.validator.js';

test('registerSchema accepts valid payload and normalizes email', () => {
  const result = registerSchema.safeParse({
    name: '  Jane Doe ',
    email: '  JANE@Example.COM ',
    password: 'Password123',
  });
  assert.equal(result.success, true);
  assert.equal(result.data.name, 'Jane Doe');
  assert.equal(result.data.email, 'jane@example.com');
});

test('registerSchema rejects weak password and invalid email', () => {
  const result = registerSchema.safeParse({
    name: 'J',
    email: 'not-an-email',
    password: '123',
  });
  assert.equal(result.success, false);
  assert.ok(result.error.issues.length >= 3);
});

test('loginSchema requires non-empty password', () => {
  const result = loginSchema.safeParse({ email: 'a@b.com', password: '' });
  assert.equal(result.success, false);
});

test('createBoardSchema validates hex color and applies defaults', () => {
  const ok = createBoardSchema.safeParse({ title: 'Sprint 1' });
  assert.equal(ok.success, true);
  assert.equal(ok.data.color, '#4f46e5');

  const bad = createBoardSchema.safeParse({ title: 'Sprint 1', color: 'blue' });
  assert.equal(bad.success, false);
});

test('createTaskSchema and moveTaskSchema enforce allowed enums', () => {
  const taskOk = createTaskSchema.safeParse({
    title: 'Wire Kanban API',
    priority: 'high',
    labels: [{ name: 'Backend', color: '#10b981' }],
  });
  assert.equal(taskOk.success, true);
  assert.equal(taskOk.data.status, 'todo');

  const moveBad = moveTaskSchema.safeParse({ status: 'archived', order: -1 });
  assert.equal(moveBad.success, false);
});
