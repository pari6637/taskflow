import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError } from '../src/utils/apiError.js';

test('ApiError factories set expected status codes and messages', () => {
  const bad = ApiError.badRequest('Invalid input', [{ field: 'email', message: 'Required' }]);
  assert.equal(bad.statusCode, 400);
  assert.equal(bad.message, 'Invalid input');
  assert.equal(bad.details.length, 1);
  assert.equal(bad.isOperational, true);

  assert.equal(ApiError.unauthorized().statusCode, 401);
  assert.equal(ApiError.forbidden().statusCode, 403);
  assert.equal(ApiError.notFound('Missing').statusCode, 404);
  assert.equal(ApiError.conflict('Duplicate').statusCode, 409);
});
