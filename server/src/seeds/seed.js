import mongoose from 'mongoose';
import { env, validateEnv } from '../config/env.js';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Board from '../models/Board.js';
import Task from '../models/Task.js';
import Comment from '../models/Comment.js';
import Activity from '../models/Activity.js';

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const seed = async () => {
  validateEnv();
  await connectDB(env.mongoUri);

  console.log('[seed] Clearing existing demo data...');
  await Promise.all([
    Comment.deleteMany({}),
    Activity.deleteMany({}),
    Task.deleteMany({}),
    Board.deleteMany({}),
    User.deleteMany({}),
  ]);

  console.log('[seed] Creating demo users...');
  const [alex, maya, rohan] = await User.create([
    {
      name: 'Alex Rivera',
      email: 'alex@taskflow.dev',
      password: 'Password123!',
      bio: 'Product lead overseeing sprint delivery and roadmap milestones.',
      avatarColor: '#4f46e5',
    },
    {
      name: 'Maya Patel',
      email: 'maya@taskflow.dev',
      password: 'Password123!',
      bio: 'Full-stack engineer focused on API design and React UI.',
      avatarColor: '#059669',
    },
    {
      name: 'Rohan Mehta',
      email: 'rohan@taskflow.dev',
      password: 'Password123!',
      bio: 'UI/UX designer crafting accessible workflows and component systems.',
      avatarColor: '#d97706',
    },
  ]);

  console.log('[seed] Creating sample boards...');
  const [productBoard, marketingBoard, academicBoard] = await Board.create([
    {
      title: 'Product Launch v2',
      description: 'Core engineering and design checklist for the v2.0 public release.',
      color: '#4f46e5',
      owner: alex._id,
      members: [
        { user: maya._id, role: 'editor' },
        { user: rohan._id, role: 'editor' },
      ],
    },
    {
      title: 'Campus Event Hub',
      description: 'Logistics, speaker outreach, and promo campaign for TechFest 2027.',
      color: '#059669',
      owner: alex._id,
      members: [{ user: rohan._id, role: 'editor' }],
    },
    {
      title: 'MERN Capstone Tracker',
      description: 'Final assignment milestones covering database, API, deployment, and docs.',
      color: '#d97706',
      owner: alex._id,
      members: [{ user: maya._id, role: 'viewer' }],
    },
  ]);

  console.log('[seed] Creating sample tasks...');
  const tasksData = [
    // Product Launch v2
    {
      board: productBoard._id,
      title: 'Design responsive Kanban card layout',
      description: 'Include priority chips, due date indicator, subtask progress bar, and avatar stack.',
      status: 'done',
      priority: 'high',
      order: 0,
      assignee: rohan._id,
      createdBy: alex._id,
      dueDate: daysFromNow(-4),
      completedAt: daysFromNow(-3),
      labels: [{ name: 'Design', color: '#8b5cf6' }, { name: 'UI', color: '#06b6d4' }],
      subtasks: [
        { title: 'Sketch mobile card spacing', completed: true },
        { title: 'Verify dark mode contrast ratios', completed: true },
      ],
    },
    {
      board: productBoard._id,
      title: 'Implement JWT refresh and auth middleware',
      description: 'Protect private routes with Bearer verification and clear 401 responses.',
      status: 'done',
      priority: 'urgent',
      order: 1,
      assignee: maya._id,
      createdBy: alex._id,
      dueDate: daysFromNow(-2),
      completedAt: daysFromNow(-1),
      labels: [{ name: 'Backend', color: '#10b981' }, { name: 'Security', color: '#ef4444' }],
      subtasks: [
        { title: 'Hash passwords with bcryptjs', completed: true },
        { title: 'Add zod validation schemas', completed: true },
        { title: 'Write unit tests for auth guard', completed: true },
      ],
    },
    {
      board: productBoard._id,
      title: 'Add drag-and-drop column reordering',
      description: 'Allow dragging cards smoothly across To Do, In Progress, In Review, and Done.',
      status: 'in_progress',
      priority: 'high',
      order: 0,
      assignee: maya._id,
      createdBy: alex._id,
      dueDate: daysFromNow(2),
      labels: [{ name: 'Frontend', color: '#4f46e5' }],
      subtasks: [
        { title: 'Persist moved order via PATCH /move', completed: true },
        { title: 'Add optimistic UI rollback on error', completed: false },
      ],
    },
    {
      board: productBoard._id,
      title: 'Review API rate limiting and CORS headers',
      description: 'Confirm production Vercel origin works cleanly against Render backend.',
      status: 'review',
      priority: 'medium',
      order: 0,
      assignee: alex._id,
      createdBy: maya._id,
      dueDate: daysFromNow(1),
      labels: [{ name: 'DevOps', color: '#f59e0b' }],
      subtasks: [{ title: 'Test preflight OPTIONS request', completed: true }],
    },
    {
      board: productBoard._id,
      title: 'Build analytics trend chart tooltip',
      description: 'Show exact created vs completed task counts on hover for the past 7 days.',
      status: 'todo',
      priority: 'medium',
      order: 0,
      assignee: rohan._id,
      createdBy: alex._id,
      dueDate: daysFromNow(5),
      labels: [{ name: 'Analytics', color: '#0891b2' }],
      subtasks: [],
    },
    {
      board: productBoard._id,
      title: 'Write end-to-end smoke test checklist',
      description: 'Document manual QA steps for login, board CRUD, task moves, and comments.',
      status: 'todo',
      priority: 'low',
      order: 1,
      assignee: alex._id,
      createdBy: alex._id,
      dueDate: daysFromNow(7),
      labels: [{ name: 'QA', color: '#64748b' }],
      subtasks: [],
    },
    // Campus Event Hub
    {
      board: marketingBoard._id,
      title: 'Finalize keynote speaker lineup',
      description: 'Confirm schedules with three industry alumni speakers.',
      status: 'done',
      priority: 'high',
      order: 0,
      assignee: alex._id,
      createdBy: alex._id,
      dueDate: daysFromNow(-5),
      completedAt: daysFromNow(-4),
      labels: [{ name: 'Speakers', color: '#059669' }],
      subtasks: [{ title: 'Send calendar invites', completed: true }],
    },
    {
      board: marketingBoard._id,
      title: 'Publish registration landing page',
      description: 'Deploy mobile-friendly RSVP page with venue map and FAQs.',
      status: 'in_progress',
      priority: 'high',
      order: 0,
      assignee: rohan._id,
      createdBy: alex._id,
      dueDate: daysFromNow(-1),
      labels: [{ name: 'Promo', color: '#e11d48' }],
      subtasks: [
        { title: 'Add sponsor logo bar', completed: true },
        { title: 'Test form validation', completed: false },
      ],
    },
    {
      board: marketingBoard._id,
      title: 'Print attendee badges and lanyards',
      description: 'Order 250 eco-friendly badges from campus print shop.',
      status: 'todo',
      priority: 'medium',
      order: 0,
      assignee: rohan._id,
      createdBy: alex._id,
      dueDate: daysFromNow(4),
      labels: [{ name: 'Logistics', color: '#d97706' }],
      subtasks: [],
    },
    // MERN Capstone Tracker
    {
      board: academicBoard._id,
      title: 'Configure MongoDB Atlas cluster & env',
      description: 'Whitelist IP access, create DB user, and add MONGO_URI to Render.',
      status: 'done',
      priority: 'urgent',
      order: 0,
      assignee: alex._id,
      createdBy: alex._id,
      dueDate: daysFromNow(-1),
      completedAt: daysFromNow(0),
      labels: [{ name: 'Database', color: '#10b981' }],
      subtasks: [],
    },
    {
      board: academicBoard._id,
      title: 'Deploy frontend to Vercel and backend to Render',
      description: 'Verify live URLs load cleanly and persist tasks in MongoDB Atlas.',
      status: 'review',
      priority: 'urgent',
      order: 0,
      assignee: alex._id,
      createdBy: alex._id,
      dueDate: daysFromNow(1),
      labels: [{ name: 'Deployment', color: '#4f46e5' }],
      subtasks: [],
    },
    {
      board: academicBoard._id,
      title: 'Add live URL and screenshots to README',
      description: 'Update README.md with production link, API table, and setup guide.',
      status: 'todo',
      priority: 'high',
      order: 0,
      assignee: alex._id,
      createdBy: alex._id,
      dueDate: daysFromNow(2),
      labels: [{ name: 'Docs', color: '#2563eb' }],
      subtasks: [],
    },
  ];

  const createdTasks = await Task.insertMany(tasksData);

  console.log('[seed] Creating sample comments and activity...');
  const dndTask = createdTasks.find((t) => t.title.includes('drag-and-drop'));
  const corsTask = createdTasks.find((t) => t.title.includes('CORS'));

  await Comment.create([
    {
      task: dndTask._id,
      author: alex._id,
      content: 'Great progress! Make sure keyboard users can also move cards via the status dropdown.',
    },
    {
      task: dndTask._id,
      author: maya._id,
      content: 'Good catch — adding a quick move selector inside the task drawer too.',
    },
    {
      task: corsTask._id,
      author: maya._id,
      content: 'Trailing slashes are normalized in env.js so Vercel URLs match either way.',
    },
  ]);

  await Activity.create([
    {
      board: productBoard._id,
      actor: alex._id,
      action: 'board_created',
      details: 'Alex Rivera created board "Product Launch v2"',
    },
    {
      board: productBoard._id,
      task: dndTask._id,
      actor: maya._id,
      action: 'task_moved',
      details: 'Maya Patel moved "Add drag-and-drop column reordering" to In Progress',
    },
    {
      board: productBoard._id,
      task: dndTask._id,
      actor: alex._id,
      action: 'comment_added',
      details: 'Alex Rivera commented on "Add drag-and-drop column reordering"',
    },
    {
      board: academicBoard._id,
      actor: alex._id,
      action: 'board_created',
      details: 'Alex Rivera created board "MERN Capstone Tracker"',
    },
  ]);

  console.log('[seed] Done! Demo login credentials:');
  console.log('  Email: alex@taskflow.dev   | Password: Password123!');
  console.log('  Email: maya@taskflow.dev   | Password: Password123!');
  console.log('  Email: rohan@taskflow.dev  | Password: Password123!');

  await mongoose.connection.close();
};

seed().catch(async (err) => {
  console.error('[seed] Failed:', err.message);
  await mongoose.connection.close();
  process.exit(1);
});
