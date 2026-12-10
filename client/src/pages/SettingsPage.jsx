import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Settings, Save } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import UserAvatar from '../components/shared/UserAvatar';
import LoadingSkeleton from '../components/shared/LoadingSkeleton';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [status, setStatus] = useState('online');
  const [statusText, setStatusText] = useState('');
  const [prefs, setPrefs] = useState({
    mentionsOnly: false,
    desktopAlerts: true,
    dailyDigestTime: '09:00',
    muteNonPriorityChannels: false,
    compactMode: false,
    externalLinkWarnings: true,
  });

  useEffect(() => {
    let mounted = true;
    const fetchPrefs = async () => {
      try {
        const { data } = await api.get('/users/me/preferences');
        if (!mounted) return;
        const u = data.user;
        setName(u.name || '');
        setRoleTitle(u.roleTitle || '');
        setStatus(u.status || 'online');
        setStatusText(u.statusText || '');
        setPrefs((prev) => ({ ...prev, ...(data.preferences || {}) }));
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load settings');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchPrefs();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Display name is required');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.patch('/users/me/preferences', {
        name: name.trim(),
        roleTitle: roleTitle.trim(),
        status,
        statusText: statusText.trim(),
        notificationPreferences: prefs,
      });
      updateUser(data.user);
      toast.success('Preferences saved to your account');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  const togglePref = (key) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F4F6FA]">
      <div className="max-w-3xl mx-auto px-5 py-6 space-y-6">
        <div className="bg-white border border-[#E2E6EF] rounded-xl p-5 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] flex items-center justify-center text-[#5B6EE1]">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-[#1E2430]">Workspace & Focus Settings</h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Manage your profile status, notification calmness, and security preferences.
            </p>
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton rows={3} />
        ) : (
          <form onSubmit={handleSave} className="space-y-5">
            {/* Profile & Presence */}
            <section className="bg-white border border-[#E2E6EF] rounded-xl p-5 space-y-4 shadow-sm">
              <div className="flex items-center gap-3.5 pb-3.5 border-b border-[#E2E6EF]">
                <UserAvatar user={{ ...user, name, status }} size="lg" showStatus={true} />
                <div>
                  <div className="text-sm font-semibold text-[#1E2430]">{name || user?.name}</div>
                  <div className="text-xs text-[#64748B]">{user?.email}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#1E2430] mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E2E6EF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1E2430] mb-1">
                    Role Title
                  </label>
                  <input
                    type="text"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E2E6EF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1E2430] mb-1">
                    Presence Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E2E6EF] bg-white"
                  >
                    <option value="online">Online</option>
                    <option value="focus">Focus Mode</option>
                    <option value="away">Away</option>
                    <option value="offline">Appear Offline</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1E2430] mb-1">
                    Status Note
                  </label>
                  <input
                    type="text"
                    value={statusText}
                    onChange={(e) => setStatusText(e.target.value)}
                    placeholder="What are you focusing on?"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E2E6EF]"
                  />
                </div>
              </div>
            </section>

            {/* Focus & Notification Preferences */}
            <section className="bg-white border border-[#E2E6EF] rounded-xl p-5 space-y-4 shadow-sm">
              <h2 className="text-sm font-semibold text-[#1E2430] pb-2.5 border-b border-[#E2E6EF]">
                Notification & Calmness Preferences
              </h2>

              <div className="space-y-3">
                {[
                  {
                    key: 'mentionsOnly',
                    label: 'Mentions-only channel alerts',
                    desc: 'Only notify on direct @mentions and thread replies rather than all channel messages.',
                  },
                  {
                    key: 'muteNonPriorityChannels',
                    label: 'Mute non-priority channels during Focus',
                    desc: 'Suppress unread badges for channels outside your active focus queue.',
                  },
                  {
                    key: 'desktopAlerts',
                    label: 'Show in-app toast alerts',
                    desc: 'Display subtle confirmation and notification updates.',
                  },
                  {
                    key: 'compactMode',
                    label: 'Compact message density',
                    desc: 'Reduce vertical padding between messages to view more context at once.',
                  },
                  {
                    key: 'externalLinkWarnings',
                    label: 'Confirm before opening external links',
                    desc: 'Show destination domain verification prompt when clicking links outside Harbor.',
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start justify-between gap-4 py-1.5 cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-medium text-[#1E2430]">{item.label}</div>
                      <div className="text-[11px] text-[#64748B]">{item.desc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(prefs[item.key])}
                      onChange={() => togglePref(item.key)}
                      className="mt-0.5 h-4 w-4 rounded border-[#E2E6EF] text-[#5B6EE1]"
                    />
                  </label>
                ))}

                <div className="pt-3 flex items-center justify-between border-t border-[#F1F5F9]">
                  <div>
                    <div className="text-xs font-medium text-[#1E2430]">Daily Digest Time</div>
                    <div className="text-[11px] text-[#64748B]">
                      Preferred morning schedule for your Focus Centre digest summary.
                    </div>
                  </div>
                  <input
                    type="time"
                    value={prefs.dailyDigestTime || '09:00'}
                    onChange={(e) =>
                      setPrefs((prev) => ({ ...prev, dailyDigestTime: e.target.value }))
                    }
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-[#E2E6EF] bg-white"
                  />
                </div>
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#5B6EE1] hover:bg-[#4A5CD0] text-white disabled:opacity-60 shadow-sm"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
