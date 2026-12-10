import { createContext, useState, useEffect, useCallback, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from './AuthContext';

export const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const { isAuthenticated } = useContext(AuthContext);
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(null);
  const [channels, setChannels] = useState([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  const [focusPendingCount, setFocusPendingCount] = useState(0);
  const [loadingWorkspaces, setLoadingWorkspaces] = useState(false);
  const [loadingChannels, setLoadingChannels] = useState(false);

  const fetchWorkspaces = useCallback(async () => {
    if (!isAuthenticated) return [];
    setLoadingWorkspaces(true);
    try {
      const { data } = await api.get('/workspaces');
      const list = data.workspaces || [];
      setWorkspaces(list);
      setActiveWorkspaceId((prev) => {
        if (prev && list.some((w) => w._id === prev)) return prev;
        return list[0]?._id || null;
      });
      return list;
    } finally {
      setLoadingWorkspaces(false);
    }
  }, [isAuthenticated]);

  const fetchChannels = useCallback(
    async (wsId) => {
      const targetId = wsId || activeWorkspaceId;
      if (!isAuthenticated || !targetId) return [];
      setLoadingChannels(true);
      try {
        const { data } = await api.get('/channels', { params: { workspaceId: targetId } });
        setChannels(data.channels || []);
        return data.channels || [];
      } finally {
        setLoadingChannels(false);
      }
    },
    [isAuthenticated, activeWorkspaceId]
  );

  const fetchBadges = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const [notifRes, focusRes] = await Promise.all([
        api.get('/notifications', { params: { unreadOnly: 'true' } }),
        api.get('/focus'),
      ]);
      setUnreadNotificationsCount(notifRes.data.unreadCount || 0);
      setFocusPendingCount(focusRes.data.summary?.totalPending || 0);
    } catch {
      // ignore badge poll errors silently
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchWorkspaces();
      fetchBadges();
    } else {
      setWorkspaces([]);
      setChannels([]);
      setActiveWorkspaceId(null);
    }
  }, [isAuthenticated, fetchWorkspaces, fetchBadges]);

  useEffect(() => {
    if (isAuthenticated && activeWorkspaceId) {
      fetchChannels(activeWorkspaceId);
    }
  }, [isAuthenticated, activeWorkspaceId, fetchChannels]);

  const activeWorkspace = workspaces.find((w) => w._id === activeWorkspaceId) || null;

  const members = (activeWorkspace?.members || [])
    .map((m) => ({
      ...m.userId,
      workspaceRole: m.role,
    }))
    .filter((m) => m && m._id);

  const markChannelAsRead = useCallback(
    async (channelId) => {
      try {
        await api.post(`/channels/${channelId}/read`);
        setChannels((prev) =>
          prev.map((ch) => (ch._id === channelId ? { ...ch, unreadCount: 0 } : ch))
        );
        fetchBadges();
      } catch {
        // non-blocking
      }
    },
    [fetchBadges]
  );

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        activeWorkspace,
        activeWorkspaceId,
        setActiveWorkspaceId,
        members,
        channels,
        setChannels,
        loadingWorkspaces,
        loadingChannels,
        unreadNotificationsCount,
        focusPendingCount,
        fetchWorkspaces,
        fetchChannels,
        fetchBadges,
        markChannelAsRead,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
