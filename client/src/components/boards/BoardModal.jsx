import { useEffect, useState } from 'react';
import { BOARD_COLORS } from '../../utils/constants';
import { Modal } from '../ui/Modal';
import { Input, Textarea } from '../ui/Input';
import { Button } from '../ui/Button';

export const BoardModal = ({ open, onClose, onSubmit, initialBoard = null, loading = false }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(BOARD_COLORS[0]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setTitle(initialBoard?.title || '');
      setDescription(initialBoard?.description || '');
      setColor(initialBoard?.color || BOARD_COLORS[0]);
      setError('');
    }
  }, [open, initialBoard]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      setError('Board title must be at least 2 characters.');
      return;
    }
    setError('');
    await onSubmit({ title: title.trim(), description: description.trim(), color });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialBoard ? 'Edit board' : 'Create new board'}
      subtitle={
        initialBoard
          ? 'Update your board details and accent color.'
          : 'Organize tasks, team members, and milestones in one place.'
      }
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Board title"
          name="boardTitle"
          placeholder="e.g. Q1 Product Roadmap"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={error}
          required
          autoFocus
        />

        <Textarea
          label="Description (optional)"
          name="boardDescription"
          placeholder="What is this board tracking?"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Accent color
          </span>
          <div className="flex flex-wrap gap-2">
            {BOARD_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setColor(hex)}
                style={{ backgroundColor: hex }}
                className={`h-7 w-7 rounded-lg transition ${
                  color === hex ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900' : 'hover:scale-105'
                }`}
                aria-label={`Choose color ${hex}`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {initialBoard ? 'Save changes' : 'Create board'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
