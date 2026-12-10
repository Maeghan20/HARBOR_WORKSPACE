import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

export function useMessages(channelId, currentUser) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const fetchMessages = useCallback(async () => {
    if (!channelId) {
      setMessages([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get(`/channels/${channelId}/messages`);
      setMessages(data.messages || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to load messages';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [channelId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const sendMessage = useCallback(
    async ({ content, files = [], mentions = [] }) => {
      if (!channelId) return null;
      setSending(true);
      try {
        let res;
        if (files.length > 0) {
          const formData = new FormData();
          formData.append('content', content || '');
          formData.append('mentions', JSON.stringify(mentions));
          files.forEach((f) => formData.append('files', f));
          res = await api.post(`/channels/${channelId}/messages`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        } else {
          res = await api.post(`/channels/${channelId}/messages`, {
            content,
            mentions,
          });
        }
        const created = res.data.message;
        setMessages((prev) => [...prev, created]);
        return created;
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to send message');
        throw err;
      } finally {
        setSending(false);
      }
    },
    [channelId]
  );

  const editMessage = useCallback(async (messageId, content) => {
    const previous = messages;
    // Optimistic update
    setMessages((prev) =>
      prev.map((m) =>
        m._id === messageId ? { ...m, content, editedAt: new Date().toISOString() } : m
      )
    );
    try {
      const { data } = await api.patch(`/messages/${messageId}`, { content });
      setMessages((prev) => prev.map((m) => (m._id === messageId ? data.message : m)));
      toast.success('Message updated');
      return data.message;
    } catch (err) {
      setMessages(previous);
      toast.error(err.response?.data?.message || 'Failed to update message');
      throw err;
    }
  }, [messages]);

  const deleteMessage = useCallback(async (messageId) => {
    const previous = messages;
    setMessages((prev) => prev.filter((m) => m._id !== messageId));
    try {
      await api.delete(`/messages/${messageId}`);
      toast.success('Message deleted');
    } catch (err) {
      setMessages(previous);
      toast.error(err.response?.data?.message || 'Failed to delete message');
      throw err;
    }
  }, [messages]);

  const toggleReaction = useCallback(
    async (messageId, key) => {
      const previous = messages;
      // Optimistic reaction toggle
      setMessages((prev) =>
        prev.map((msg) => {
          if (msg._id !== messageId) return msg;
          const reactions = [...(msg.reactions || [])];
          const existingIdx = reactions.findIndex((r) => r.key === key);
          if (existingIdx > -1) {
            const existing = reactions[existingIdx];
            const hasReacted = existing.users.some(
              (u) => (u._id || u) === currentUser?._id
            );
            const nextUsers = hasReacted
              ? existing.users.filter((u) => (u._id || u) !== currentUser?._id)
              : [...existing.users, currentUser];
            if (nextUsers.length === 0) {
              reactions.splice(existingIdx, 1);
            } else {
              reactions[existingIdx] = { ...existing, users: nextUsers };
            }
          } else {
            reactions.push({ key, users: [currentUser] });
          }
          return { ...msg, reactions };
        })
      );

      try {
        const { data } = await api.post(`/messages/${messageId}/reactions`, { key });
        setMessages((prev) => prev.map((m) => (m._id === messageId ? data.message : m)));
      } catch (err) {
        setMessages(previous);
        toast.error(err.response?.data?.message || 'Failed to update reaction');
      }
    },
    [messages, currentUser]
  );

  const patchLocalMessage = useCallback((messageId, updates) => {
    setMessages((prev) =>
      prev.map((m) => (m._id === messageId ? { ...m, ...updates } : m))
    );
  }, []);

  return {
    messages,
    loading,
    sending,
    error,
    fetchMessages,
    sendMessage,
    editMessage,
    deleteMessage,
    toggleReaction,
    patchLocalMessage,
  };
}
