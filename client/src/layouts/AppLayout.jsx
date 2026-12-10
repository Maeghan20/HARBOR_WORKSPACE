import { useState, useContext, useMemo } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';
import { WorkspaceContext } from '../context/WorkspaceContext';
import WorkspaceRail from '../components/layout/WorkspaceRail';
import Sidebar from '../components/layout/Sidebar';
import TopBar from '../components/layout/TopBar';
import Modal from '../components/shared/Modal';
import UserAvatar from '../components/shared/UserAvatar';
import ExternalUserBadge from '../components/security/ExternalUserBadge';
import api from '../services/api';

export default function AppLayout() {
  const { user, logout } = useContext(AuthContext);
  const {
    workspaces,
    activeWorkspace,
    activeWorkspaceId,
    setActiveWorkspaceId,
    members,
    channels,
    unreadNotificationsCount,
    focusPendingCount,
    fetchChannels,
  } = useContext(WorkspaceContext);

  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Create Channel Modal state
  const [createChannelOpen, setCreateChannelOpen] = useState(false);
  const [channelName, setChannelName] = useState('');
  const [channelDesc, setChannelDesc] = useState('');
  const [channelType, setChannelType] = useState('public');
  const [creatingChannel, setCreatingChannel] = useState(false);

  // New DM Modal state
  const [createDmOpen, setCreateDmOpen] = useState(false);
  const [selectedDmUsers, setSelectedDmUsers] = useState([]);
  const [groupDmName, setGroupDmName] = useState('');
  const [creatingDm, setCreatingDm] = useState(false);

  const defaultChannelPath = useMemo(() => {
    const firstChannel =
      channels.find((c) => c.type === 'public' && c.name === 'general') ||
      channels.find((c) => c.type === 'public' || c.type === 'private') ||
      channels[0];
    if (firstChannel && activeWorkspaceId) {
      return firstChannel.type === 'dm' || firstChannel.type === 'group_dm'
        ? `/workspace/${activeWorkspaceId}/dm/${firstChannel._id}`
        : `/workspace/${activeWorkspaceId}/channel/${firstChannel._id}`;
    }
    return '/focus';
  }, [channels, activeWorkspaceId]);

  const handleCreateChannel = async (e) => {
    e.preventDefault();
    if (!channelName.trim() || !activeWorkspaceId) return;
    setCreatingChannel(true);
    try {
      const { data } = await api.post('/channels', {
        workspaceId: activeWorkspaceId,
        name: channelName.trim(),
        description: channelDesc.trim(),
        type: channelType,
      });
      await fetchChannels(activeWorkspaceId);
      setCreateChannelOpen(false);
      setChannelName('');
      setChannelDesc('');
      setChannelType('public');
      toast.success(`Channel #${data.channel.name} created`);
      navigate(`/workspace/${activeWorkspaceId}/channel/${data.channel._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create channel');
    } finally {
      setCreatingChannel(false);
    }
  };

  const toggleDmMember = (memberId) => {
    setSelectedDmUsers((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const handleStartDm = async (e) => {
    e.preventDefault();
    if (selectedDmUsers.length === 0 || !activeWorkspaceId) return;
    setCreatingDm(true);
    try {
      const isGroup = selectedDmUsers.length > 1;
      const { data } = await api.post('/channels', {
        workspaceId: activeWorkspaceId,
        type: isGroup ? 'group_dm' : 'dm',
        name: isGroup ? groupDmName.trim() : undefined,
        memberIds: selectedDmUsers,
      });
      await fetchChannels(activeWorkspaceId);
      setCreateDmOpen(false);
      setSelectedDmUsers([]);
      setGroupDmName('');
      navigate(`/workspace/${activeWorkspaceId}/dm/${data.channel._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to start conversation');
    } finally {
      setCreatingDm(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const otherMembers = members.filter((m) => m._id !== user?._id);

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-[#F8F9FB]">
      {/* Desktop Left Workspace Rail & Sidebar */}
      <div className="hidden md:flex h-full shrink-0">
        <WorkspaceRail
          workspaces={workspaces}
          activeWorkspaceId={activeWorkspaceId}
          onSelectWorkspace={setActiveWorkspaceId}
          user={user}
          unreadNotificationsCount={unreadNotificationsCount}
          focusPendingCount={focusPendingCount}
          defaultChannelPath={defaultChannelPath}
          onLogout={handleLogout}
        />
        <Sidebar
          workspaces={workspaces}
          activeWorkspace={activeWorkspace}
          onSelectWorkspace={setActiveWorkspaceId}
          channels={channels}
          currentUserId={user?._id}
          unreadNotificationsCount={unreadNotificationsCount}
          focusPendingCount={focusPendingCount}
          defaultChannelPath={defaultChannelPath}
          onOpenCreateChannel={() => setCreateChannelOpen(true)}
          onOpenCreateDm={() => setCreateDmOpen(true)}
        />
      </div>

      {/* Mobile Collapsible Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#1E2533]/50"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 flex h-full">
            <WorkspaceRail
              workspaces={workspaces}
              activeWorkspaceId={activeWorkspaceId}
              onSelectWorkspace={setActiveWorkspaceId}
              user={user}
              unreadNotificationsCount={unreadNotificationsCount}
              focusPendingCount={focusPendingCount}
              defaultChannelPath={defaultChannelPath}
              onLogout={handleLogout}
            />
            <Sidebar
              workspaces={workspaces}
              activeWorkspace={activeWorkspace}
              onSelectWorkspace={setActiveWorkspaceId}
              channels={channels}
              currentUserId={user?._id}
              unreadNotificationsCount={unreadNotificationsCount}
              focusPendingCount={focusPendingCount}
              defaultChannelPath={defaultChannelPath}
              onOpenCreateChannel={() => {
                setMobileNavOpen(false);
                setCreateChannelOpen(true);
              }}
              onOpenCreateDm={() => {
                setMobileNavOpen(false);
                setCreateDmOpen(true);
              }}
              onCloseMobile={() => setMobileNavOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col h-full">
        <TopBar
          onToggleMobileNav={() => setMobileNavOpen(true)}
          workspaceName={activeWorkspace?.name}
          focusPendingCount={focusPendingCount}
          unreadNotificationsCount={unreadNotificationsCount}
        />
        <main className="flex-1 min-h-0 overflow-hidden flex flex-col">
          <Outlet />
        </main>
      </div>

      {/* Create Channel Modal */}
      <Modal
        isOpen={createChannelOpen}
        onClose={() => setCreateChannelOpen(false)}
        title="Create Channel"
        subtitle={`Add a new conversation channel in ${activeWorkspace?.name || 'workspace'}.`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateChannel} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#252B36] mb-1">
              Channel Name
            </label>
            <input
              type="text"
              required
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              placeholder="e.g. release-coordination"
              className="w-full px-3 py-2 text-sm rounded-md border border-[#E5E8ED] focus:border-[#6879A8] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#252B36] mb-1">
              Visibility
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setChannelType('public')}
                className={`p-2.5 text-left rounded-md border text-xs ${
                  channelType === 'public'
                    ? 'border-[#6879A8] bg-[#EDF0F7] text-[#252B36]'
                    : 'border-[#E5E8ED] bg-white text-[#737D8C]'
                }`}
              >
                <div className="font-semibold">Public</div>
                <div className="text-[11px] mt-0.5">Anyone in workspace can join</div>
              </button>
              <button
                type="button"
                onClick={() => setChannelType('private')}
                className={`p-2.5 text-left rounded-md border text-xs ${
                  channelType === 'private'
                    ? 'border-[#6879A8] bg-[#EDF0F7] text-[#252B36]'
                    : 'border-[#E5E8ED] bg-white text-[#737D8C]'
                }`}
              >
                <div className="font-semibold">Private</div>
                <div className="text-[11px] mt-0.5">Invited members only</div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#252B36] mb-1">
              Description (optional)
            </label>
            <textarea
              rows={2}
              value={channelDesc}
              onChange={(e) => setChannelDesc(e.target.value)}
              placeholder="What is this channel used for?"
              className="w-full px-3 py-2 text-xs rounded-md border border-[#E5E8ED] focus:border-[#6879A8] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setCreateChannelOpen(false)}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md border border-[#E5E8ED] text-[#252B36] hover:bg-[#F1F3F6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingChannel || !channelName.trim()}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-[#6879A8] hover:bg-[#586999] text-white disabled:opacity-50"
            >
              {creatingChannel ? 'Creating...' : 'Create Channel'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Start Direct Message Modal */}
      <Modal
        isOpen={createDmOpen}
        onClose={() => setCreateDmOpen(false)}
        title="New Direct Message"
        subtitle="Select one teammate for a 1:1 chat or multiple for a group conversation."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleStartDm} className="space-y-4">
          <div className="max-h-60 overflow-y-auto divide-y divide-[#E5E8ED] border border-[#E5E8ED] rounded-md">
            {otherMembers.map((member) => {
              const checked = selectedDmUsers.includes(member._id);
              return (
                <label
                  key={member._id}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 cursor-pointer hover:bg-[#F8F9FB]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDmMember(member._id)}
                      className="rounded border-[#E5E8ED] text-[#6879A8]"
                    />
                    <UserAvatar user={member} size="sm" showStatus={true} />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#252B36] truncate">
                        {member.name}
                      </div>
                      <div className="text-[11px] text-[#737D8C] truncate">
                        {member.roleTitle}
                      </div>
                    </div>
                  </div>
                  {member.isExternal && (
                    <ExternalUserBadge organization={member.organization} compact />
                  )}
                </label>
              );
            })}
          </div>

          {selectedDmUsers.length > 1 && (
            <div>
              <label className="block text-xs font-medium text-[#252B36] mb-1">
                Group Name (optional)
              </label>
              <input
                type="text"
                value={groupDmName}
                onChange={(e) => setGroupDmName(e.target.value)}
                placeholder="e.g. Launch Review Sync"
                className="w-full px-3 py-2 text-xs rounded-md border border-[#E5E8ED]"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setCreateDmOpen(false)}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md border border-[#E5E8ED] text-[#252B36] hover:bg-[#F1F3F6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingDm || selectedDmUsers.length === 0}
              className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-[#6879A8] hover:bg-[#586999] text-white disabled:opacity-50"
            >
              {creatingDm ? 'Opening...' : 'Open Conversation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
