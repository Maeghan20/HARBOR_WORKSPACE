import { useState, useEffect, useCallback, useContext, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { WorkspaceContext } from '../context/WorkspaceContext';
import FollowUpCard from '../components/search/FollowUpCard';
import Modal from '../components/shared/Modal';
import ConfirmationDialog from '../components/shared/ConfirmationDialog';
import LoadingSkeleton from '../components/shared/LoadingSkeleton';
import EmptyState from '../components/shared/EmptyState';
import { FollowUpIllustration } from '../components/shared/Illustrations';

export default function FollowUpsPage() {
  const { user } = useContext(AuthContext);
  const { activeWorkspaceId, members, channels } = useContext(WorkspaceContext);

  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [dueFilter, setDueFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [channelId, setChannelId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState('Pending');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadFollowUps = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/followups', {
        params: { workspaceId: activeWorkspaceId || undefined },
      });
      setFollowUps(data.followUps || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load follow-ups');
    } finally {
      setLoading(false);
    }
  }, [activeWorkspaceId]);

  useEffect(() => {
    loadFollowUps();
  }, [loadFollowUps]);

  const filteredFollowUps = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    return followUps.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (assigneeFilter && item.assignedTo?._id !== assigneeFilter) return false;
      if (dueFilter) {
        const d = new Date(item.dueDate);
        if (dueFilter === 'overdue' && (d >= startOfToday || item.status === 'Completed')) {
          return false;
        }
        if (dueFilter === 'today' && (d < startOfToday || d > endOfToday)) {
          return false;
        }
        if (dueFilter === 'upcoming' && d <= endOfToday) {
          return false;
        }
      }
      return true;
    });
  }, [followUps, statusFilter, assigneeFilter, dueFilter]);

  const openCreateModal = () => {
    setEditingItem(null);
    setTitle('');
    setDescription('');
    setAssignedTo(user?._id || members[0]?._id || '');
    setChannelId(channels[0]?._id || '');
    setDueDate(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
    setStatus('Pending');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setTitle(item.title);
    setDescription(item.description || '');
    setAssignedTo(item.assignedTo?._id || '');
    setChannelId(item.channelId?._id || '');
    setDueDate(new Date(item.dueDate).toISOString().slice(0, 10));
    setStatus(item.status);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;
    setSaving(true);
    try {
      if (editingItem) {
        await api.patch(`/followups/${editingItem._id}`, {
          title: title.trim(),
          description: description.trim(),
          assignedTo,
          dueDate,
          status,
        });
        toast.success('Follow-up updated');
      } else {
        await api.post('/followups', {
          workspaceId: activeWorkspaceId,
          channelId: channelId || undefined,
          title: title.trim(),
          description: description.trim(),
          assignedTo,
          dueDate,
          status,
        });
        toast.success('Follow-up created');
      }
      setModalOpen(false);
      loadFollowUps();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save follow-up');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await api.patch(`/followups/${id}`, { status: nextStatus });
      toast.success(`Status updated to ${nextStatus}`);
      loadFollowUps();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/followups/${deleteTarget._id}`);
      toast.success('Follow-up deleted');
      setDeleteTarget(null);
      loadFollowUps();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete follow-up');
    }
  };

  const completedCount = followUps.filter((f) => f.status === 'Completed').length;
  const openCount = followUps.length - completedCount;

  return (
    <div className="flex-1 overflow-y-auto bg-[#F4F6FA]">
      <div className="max-w-5xl mx-auto px-5 py-6 space-y-5">
        <div className="bg-white border border-sky-200 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <FollowUpIllustration className="w-16 h-16 shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold text-[#1E2430]">Follow-up Tracker</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                  {openCount} Open · {completedCount} Done
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                Track unresolved questions and action commitments linked back to their original messages.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#5B6EE1] hover:bg-[#4A5CD0] text-white shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Follow-up</span>
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3.5 bg-white border border-[#E2E6EF] rounded-xl shadow-sm">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wide text-[#64748B] mb-1">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#E2E6EF] bg-[#F8FAFC]"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wide text-[#64748B] mb-1">
              Assignee
            </label>
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#E2E6EF] bg-[#F8FAFC]"
            >
              <option value="">Everyone</option>
              {members.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wide text-[#64748B] mb-1">
              Due Date
            </label>
            <select
              value={dueFilter}
              onChange={(e) => setDueFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#E2E6EF] bg-[#F8FAFC]"
            >
              <option value="">Any Due Date</option>
              <option value="overdue">Overdue</option>
              <option value="today">Due Today</option>
              <option value="upcoming">Upcoming</option>
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : filteredFollowUps.length === 0 ? (
          <EmptyState
            illustration={FollowUpIllustration}
            title="No follow-ups match these filters"
            description="Create a follow-up from any message or add one manually using the button above."
          />
        ) : (
          <div className="space-y-3">
            {filteredFollowUps.map((item) => (
              <FollowUpCard
                key={item._id}
                followUp={item}
                onStatusChange={handleStatusChange}
                onEdit={openEditModal}
                onDelete={(fu) => setDeleteTarget(fu)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Follow-up' : 'Create Follow-up'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[#1E2430] mb-1">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#E2E6EF]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#1E2430] mb-1">Assignee</label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#E2E6EF] bg-white"
              >
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1E2430] mb-1">Due Date</label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#E2E6EF] bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1E2430] mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#E2E6EF] bg-white"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {!editingItem && (
            <div>
              <label className="block text-xs font-medium text-[#1E2430] mb-1">
                Related Channel (optional)
              </label>
              <select
                value={channelId}
                onChange={(e) => setChannelId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#E2E6EF] bg-white"
              >
                <option value="">None</option>
                {channels.map((ch) => (
                  <option key={ch._id} value={ch._id}>
                    #{ch.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#1E2430] mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#E2E6EF]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-[#E2E6EF]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#5B6EE1] hover:bg-[#4A5CD0] text-white"
            >
              {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Create Follow-up'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Follow-up"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        destructive
      />
    </div>
  );
}
