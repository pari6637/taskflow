import Activity from '../models/Activity.js';

export const logActivity = async ({ board, task = null, actor, action, details }) => {
  try {
    await Activity.create({ board, task, actor, action, details });
  } catch (err) {
    console.warn('[activity] Failed to log activity:', err.message);
  }
};
