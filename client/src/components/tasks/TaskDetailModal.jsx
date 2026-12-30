import { useEffect, useState } from 'react';
import {
  CheckSquare,
  MessageSquare,
  Plus,
  Send,
  Square,
  Trash2,
} from 'lucide-react';
import { commentApi, taskApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { LABEL_PRESETS, TASK_COLUMNS } from '../../utils/constants';
import {
  extractErrorMessage,
  formatDateInput,
  formatRelativeTime,
} from '../../utils/formatters';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input, Textarea } from '../ui/Input';
import { Avatar } from '../ui/Avatar';

export const TaskDetailModal = ({
  open,
  task,
  members = [],
  canEdit = true,
  onClose,
  onTaskUpdated,
  onTaskDeleted,
}) => {
  const { user } = useAuth();
  const toast = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('todo');
  const [priority, setPriority] = useState('medium');
  const [assignee, setAssignee] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [labels, setLabels] = useState([]);
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtask, setNewSubtask] = useState('');

  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!open || !task) return;
    setTitle(task.title || '');
    setDescription(task.description || '');
    setStatus(task.status || 'todo');
    setPriority(task.priority || 'medium');
    setAssignee(task.assignee?._id || '');
    setDueDate(formatDateInput(task.dueDate));
    setLabels(task.labels || []);
    setSubtasks(task.subtasks || []);
    setNewSubtask('');
    setCommentText('');

    commentApi
      .list(task._id)
      .then((data) => setComments(data.comments || []))
      .catch(() => setComments([]));
  }, [open, task]);

  if (!task) return null;

  const toggleLabel = (preset) => {
    if (!canEdit) return;
    setLabels((prev) =>
      prev.some((l) => l.name === preset.name)
        ? prev.filter((l) => l.name !== preset.name)
        : [...prev, preset]
    );
  };

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return;
    setSubtasks((prev) => [...prev, { title: newSubtask.trim(), completed: false }]);
    setNewSubtask('');
  };

  const toggleSubtask = (idx) => {
    if (!canEdit) return;
    setSubtasks((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, completed: !item.completed } : item))
    );
  };

  const removeSubtask = (idx) => {
    setSubtasks((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    if (title.trim().length < 2) {
      toast.error('Task title must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      const data = await taskApi.update(task._id, {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        assignee: assignee || null,
        dueDate: dueDate || null,
        labels,
        subtasks: subtasks.map(({ _id, title: t, completed }) => ({
          ...(_id ? { _id } : {}),
          title: t,
          completed,
        })),
      });
      onTaskUpdated(data.task);
      toast.success('Task saved');
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save task'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await taskApi.remove(task._id);
      onTaskDeleted(task._id);
      toast.success('Task deleted');
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete task'));
    } finally {
      setDeleting(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const data = await commentApi.create(task._id, commentText.trim());
      setComments((prev) => [...prev, data.comment]);
      setCommentText('');
      onTaskUpdated({ ...task, commentCount: (task.commentCount || 0) + 1 });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to post comment'));
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentApi.remove(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      onTaskUpdated({ ...task, commentCount: Math.max(0, (task.commentCount || 1) - 1) });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not delete comment'));
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Task details" size="xl">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left main column */}
        <div className="space-y-5 lg:col-span-2">
          <Input
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={!canEdit}
          />

          <Textarea
            label="Description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what needs to be done..."
            disabled={!canEdit}
          />

          {/* Subtasks */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <CheckSquare className="h-3.5 w-3.5 text-brand-500" />
                Subtasks ({subtasks.filter((s) => s.completed).length}/{subtasks.length})
              </span>
            </div>

            <div className="space-y-1.5">
              {subtasks.map((sub, idx) => (
                <div
                  key={sub._id || `${sub.title}-${idx}`}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800"
                >
                  <button
                    type="button"
                    onClick={() => toggleSubtask(idx)}
                    disabled={!canEdit}
                    className="text-brand-600 dark:text-brand-400"
                  >
                    {sub.completed ? (
                      <CheckSquare className="h-4 w-4" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-400" />
                    )}
                  </button>
                  <span
                    className={`flex-1 text-xs ${
                      sub.completed
                        ? 'text-slate-400 line-through'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {sub.title}
                  </span>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => removeSubtask(idx)}
                      className="text-slate-400 hover:text-rose-500"
                      aria-label="Remove subtask"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {canEdit && (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add a checklist item..."
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSubtask();
                    }
                  }}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <Button variant="secondary" size="sm" onClick={handleAddSubtask}>
                  <Plus className="h-3.5 w-3.5" /> Add
                </Button>
              </div>
            )}
          </div>

          {/* Comments */}
          <div className="space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <MessageSquare className="h-3.5 w-3.5 text-brand-500" />
              Comments ({comments.length})
            </span>

            <div className="max-h-56 space-y-3 overflow-y-auto pr-1">
              {comments.length === 0 ? (
                <p className="text-xs text-slate-400">No comments yet. Start the discussion!</p>
              ) : (
                comments.map((comment) => (
                  <div
                    key={comment._id}
                    className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 dark:bg-slate-950/70"
                  >
                    <Avatar user={comment.author} size="xs" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {comment.author?.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-400">
                            {formatRelativeTime(comment.createdAt)}
                          </span>
                          {String(comment.author?._id) === String(user?._id) && (
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(comment._id)}
                              className="text-slate-400 hover:text-rose-500"
                              aria-label="Delete comment"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-300">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {canEdit && (
              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <Button type="submit" size="sm">
                  <Send className="h-3.5 w-3.5" /> Post
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Right sidebar metadata */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              disabled={!canEdit}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {TASK_COLUMNS.map((col) => (
                <option key={col.key} value={col.key}>
                  {col.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              disabled={!canEdit}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Assignee
            </label>
            <select
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              disabled={!canEdit}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Due date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            disabled={!canEdit}
          />

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Labels
            </span>
            <div className="flex flex-wrap gap-1.5">
              {LABEL_PRESETS.map((preset) => {
                const active = labels.some((l) => l.name === preset.name);
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => toggleLabel(preset)}
                    disabled={!canEdit}
                    style={
                      active
                        ? { backgroundColor: preset.color, color: '#fff', borderColor: preset.color }
                        : undefined
                    }
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-medium transition ${
                      active
                        ? ''
                        : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>
          </div>

          {canEdit && (
            <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
              <Button onClick={handleSave} loading={saving} className="w-full">
                Save changes
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                loading={deleting}
                className="w-full"
              >
                <Trash2 className="h-4 w-4" /> Delete task
              </Button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
