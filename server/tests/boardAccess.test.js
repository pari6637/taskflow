import test from 'node:test';
import assert from 'node:assert/strict';
import { getUserBoardRole } from '../src/middleware/boardAccess.js';

const mockBoard = {
  owner: 'owner-id-1',
  members: [
    { user: 'editor-id-2', role: 'editor' },
    { user: { _id: 'viewer-id-3' }, role: 'viewer' },
  ],
};

test('getUserBoardRole returns correct role for owner, editor, viewer, and outsider', () => {
  assert.equal(getUserBoardRole(mockBoard, 'owner-id-1'), 'owner');
  assert.equal(getUserBoardRole(mockBoard, 'editor-id-2'), 'editor');
  assert.equal(getUserBoardRole(mockBoard, 'viewer-id-3'), 'viewer');
  assert.equal(getUserBoardRole(mockBoard, 'stranger-id-4'), null);
});
