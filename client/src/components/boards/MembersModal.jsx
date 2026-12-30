import { useState } from 'react';
import { Trash2, UserPlus } from 'lucide-react';
import { boardApi } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/formatters';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';

export const MembersModal = ({ open, onClose, board, isOwner, onBoardUpdated }) => {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('editor');
  const [submitting, setSubmitting] = useState(false);

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const data = await boardApi.addMember(board._id, { email: email.trim(), role });
      onBoardUpdated(data.board);
      setEmail('');
      toast.success('Member added to board');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not add member'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (userId) => {
    try {
      const data = await boardApi.removeMember(board._id, userId);
      onBoardUpdated(data.board);
      toast.success('Member removed');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not remove member'));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Board members"
      subtitle="Collaborators with access to this Kanban board."
      size="md"
    >
      {isOwner && (
        <form onSubmit={handleInvite} className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              label="Invite by email"
              type="email"
              placeholder="teammate@taskflow.dev"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="editor">Editor</option>
            <option value="viewer">Viewer</option>
          </select>
          <Button type="submit" loading={submitting} className="h-[38px]">
            <UserPlus className="h-4 w-4" /> Add
          </Button>
        </form>
      )}

      <div className="space-y-2.5">
        {board?.owner && (
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex items-center gap-3">
              <Avatar user={board.owner} size="sm" />
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {board.owner.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{board.owner.email}</p>
              </div>
            </div>
            <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
              Owner
            </span>
          </div>
        )}

        {(board?.members || []).map((member) => (
          <div
            key={member.user?._id}
            className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 dark:border-slate-800"
          >
            <div className="flex items-center gap-3">
              <Avatar user={member.user} size="sm" />
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {member.user?.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{member.user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {member.role}
              </span>
              {isOwner && (
                <button
                  type="button"
                  onClick={() => handleRemove(member.user._id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                  aria-label="Remove member"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
};
