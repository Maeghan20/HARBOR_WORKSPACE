import { useState, useEffect, useCallback, useContext, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import api from '../services/api';
import { WorkspaceContext } from '../context/WorkspaceContext';
import DecisionCard from '../components/search/DecisionCard';
import Modal from '../components/shared/Modal';
import ConfirmationDialog from '../components/shared/ConfirmationDialog';
import LoadingSkeleton from '../components/shared/LoadingSkeleton';
import EmptyState from '../components/shared/EmptyState';
import { DecisionIllustration } from '../components/shared/Illustrations';

export default function DecisionsPage() {
  const { activeWorkspaceId, channels } = useContext(WorkspaceContext);

  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [channelFilter, setChannelFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDecision, setEditingDecision] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [channelId, setChannelId] = useState('');
  const [status, setStatus] = useState('Approved');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadDecisions = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/decisions', {
        params: { workspaceId: activeWorkspaceId || undefined },
      });
      setDecisions(data.decisions || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load decisions');
    } finally {
      setLoading(false);
    }
  }, [activeWorkspaceId]);

  useEffect(() => {
    loadDecisions();
  }, [loadDecisions]);

  const filteredDecisions = useMemo(() => {
    return decisions.filter((d) => {
      if (channelFilter && d.channelId?._id !== channelFilter) return false;
      if (statusFilter && d.status !== statusFilter) return false;
      return true;
    });
  }, [decisions, channelFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingDecision(null);
    setTitle('');
    setDescription('');
    setChannelId(channels[0]?._id || '');
    setStatus('Approved');
    setModalOpen(true);
  };

  const openEditModal = (decision) => {
    setEditingDecision(decision);
    setTitle(decision.title);
    setDescription(decision.description || '');
    setChannelId(decision.channelId?._id || '');
    setStatus(decision.status || 'Approved');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      if (editingDecision) {
        await api.patch(`/decisions/${editingDecision._id}`, {
          title: title.trim(),
          description: description.trim(),
          status,
        });
        toast.success('Decision updated');
      } else {
        await api.post('/decisions', {
          workspaceId: activeWorkspaceId,
          channelId,
          title: title.trim(),
          description: description.trim(),
          status,
        });
        toast.success('Decision recorded');
      }
      setModalOpen(false);
      loadDecisions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save decision');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/decisions/${deleteTarget._id}`);
      toast.success('Decision deleted');
      setDeleteTarget(null);
      loadDecisions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete decision');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F4F6FA]">
      <div className="max-w-5xl mx-auto px-5 py-6 space-y-5">
        <div className="bg-white border border-emerald-200 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <DecisionIllustration className="w-16 h-16 shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold text-[#1E2430]">Decision Log</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {decisions.length} Recorded
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                Preserve key agreements with direct links back to their original conversation context.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Record Decision</span>
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 bg-white border border-[#E2E6EF] rounded-xl shadow-sm">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wide text-[#64748B] mb-1">
              Channel
            </label>
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#E2E6EF] bg-[#F8FAFC]"
            >
              <option value="">All Channels</option>
              {channels.map((ch) => (
                <option key={ch._id} value={ch._id}>
                  {ch.type === 'dm' || ch.type === 'group_dm' ? ch.name : `#${ch.name}`}
                </option>
              ))}
            </select>
          </div>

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
              <option value="Approved">Approved</option>
              <option value="Under Review">Under Review</option>
              <option value="Superseded">Superseded</option>
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : filteredDecisions.length === 0 ? (
          <EmptyState
            illustration={DecisionIllustration}
            title="No decisions recorded yet"
            description="Mark any important message as a decision from a conversation, or log a new decision above."
          />
        ) : (
          <div className="space-y-3">
            {filteredDecisions.map((decision) => (
              <DecisionCard
                key={decision._id}
                decision={decision}
                onEdit={openEditModal}
                onDelete={(d) => setDeleteTarget(d)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Decision Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingDecision ? 'Edit Decision' : 'Record Decision'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[#1E2430] mb-1">
              Decision Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#E2E6EF]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {!editingDecision && (
              <div>
                <label className="block text-xs font-medium text-[#1E2430] mb-1">
                  Channel
                </label>
                <select
                  value={channelId}
                  onChange={(e) => setChannelId(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#E2E6EF] bg-white"
                >
                  {channels.map((ch) => (
                    <option key={ch._id} value={ch._id}>
                      {ch.type === 'dm' || ch.type === 'group_dm' ? ch.name : `#${ch.name}`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#1E2430] mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-2.5 py-2 text-xs rounded-lg border border-[#E2E6EF] bg-white"
              >
                <option value="Approved">Approved</option>
                <option value="Under Review">Under Review</option>
                <option value="Superseded">Superseded</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1E2430] mb-1">
              Description & Rationale
            </label>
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
              className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {saving ? 'Saving...' : editingDecision ? 'Save Changes' : 'Record Decision'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Decision"
        message={`Remove "${deleteTarget?.title}" from the Decision Log? The original message will remain in its channel.`}
        confirmLabel="Delete"
        destructive
      />
    </div>
  );
}
