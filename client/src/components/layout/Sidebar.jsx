import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Bell,
  Bookmark,
  Search,
  CheckSquare,
  Flag,
  ShieldCheck,
  Settings,
  ChevronDown,
  ChevronRight,
  Hash,
  Lock,
  Plus,
  Users,
  X,
} from 'lucide-react';
import UserAvatar from '../shared/UserAvatar';
import { getDmPeer } from '../../utils/formatters';

export default function Sidebar({
  workspaces = [],
  activeWorkspace,
  onSelectWorkspace,
  channels = [],
  currentUserId,
  unreadNotificationsCount = 0,
  focusPendingCount = 0,
  defaultChannelPath = '/focus',
  onOpenCreateChannel,
  onOpenCreateDm,
  onCloseMobile,
}) {
  const navigate = useNavigate();
  const [channelsExpanded, setChannelsExpanded] = useState(true);
  const [dmsExpanded, setDmsExpanded] = useState(true);

  const regularChannels = channels.filter((c) => c.type === 'public' || c.type === 'private');
  const dmChannels = channels.filter((c) => c.type === 'dm' || c.type === 'group_dm');

  const navLinkClass = ({ isActive }) =>
    `flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] transition-colors ${
      isActive
        ? 'bg-[#36425C] text-white font-medium border-l-2 border-[#7C8CE0]'
        : 'text-slate-300 hover:bg-[#2E384F] hover:text-white'
    }`;

  return (
    <aside
      aria-label="Workspace sidebar"
      className="w-64 shrink-0 bg-[#222B3E] text-slate-200 flex flex-col h-full select-none border-r border-[#1A2131]"
    >
      {/* Workspace Header & Switcher */}
      <div className="px-4 py-3.5 border-b border-white/10 bg-[#263046] flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <select
            value={activeWorkspace?._id || ''}
            onChange={(e) => {
              onSelectWorkspace(e.target.value);
              navigate(`/workspace/${e.target.value}`);
              onCloseMobile?.();
            }}
            aria-label="Switch workspace"
            className="w-full bg-transparent text-sm font-semibold text-white cursor-pointer focus:outline-none truncate"
          >
            {workspaces.map((ws) => (
              <option key={ws._id} value={ws._id} className="bg-[#222B3E] text-white">
                {ws.name}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <p className="text-[11px] text-slate-400 truncate">
              {activeWorkspace?.members?.length || 0} active members
            </p>
          </div>
        </div>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="md:hidden p-1 rounded text-slate-300 hover:text-white hover:bg-white/10"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable Sections */}
      <div className="flex-1 overflow-y-auto sidebar-scroll px-2.5 py-3 space-y-5">
        {/* Core Workspace Navigation */}
        <nav className="space-y-0.5" aria-label="Workspace sections">
          <NavLink to={defaultChannelPath} onClick={onCloseMobile} className={navLinkClass}>
            <span className="flex items-center gap-2.5">
              <Home className="w-4 h-4 text-indigo-300" />
              <span>Home</span>
            </span>
          </NavLink>

          <NavLink to="/activity" onClick={onCloseMobile} className={navLinkClass}>
            <span className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-rose-300" />
              <span>Activity</span>
            </span>
            {unreadNotificationsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-rose-500 text-white">
                {unreadNotificationsCount}
              </span>
            )}
          </NavLink>

          <NavLink to="/focus" onClick={onCloseMobile} className={navLinkClass}>
            <span className="flex items-center gap-2.5">
              <Bookmark className="w-4 h-4 text-amber-300" />
              <span>Focus Centre</span>
            </span>
            {focusPendingCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-[#5B6EE1] text-white">
                {focusPendingCount}
              </span>
            )}
          </NavLink>

          <NavLink to="/search" onClick={onCloseMobile} className={navLinkClass}>
            <span className="flex items-center gap-2.5">
              <Search className="w-4 h-4 text-cyan-300" />
              <span>Smart Search</span>
            </span>
          </NavLink>

          <NavLink to="/follow-ups" onClick={onCloseMobile} className={navLinkClass}>
            <span className="flex items-center gap-2.5">
              <CheckSquare className="w-4 h-4 text-sky-300" />
              <span>Follow-ups</span>
            </span>
          </NavLink>

          <NavLink to="/decisions" onClick={onCloseMobile} className={navLinkClass}>
            <span className="flex items-center gap-2.5">
              <Flag className="w-4 h-4 text-emerald-300" />
              <span>Decisions</span>
            </span>
          </NavLink>

          <NavLink to="/security" onClick={onCloseMobile} className={navLinkClass}>
            <span className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              <span>Security Centre</span>
            </span>
          </NavLink>

          <NavLink to="/settings" onClick={onCloseMobile} className={navLinkClass}>
            <span className="flex items-center gap-2.5">
              <Settings className="w-4 h-4 text-slate-300" />
              <span>Settings</span>
            </span>
          </NavLink>
        </nav>

        {/* Channels Collapsible Section */}
        <div>
          <div className="flex items-center justify-between px-1.5 mb-1.5">
            <button
              type="button"
              onClick={() => setChannelsExpanded((prev) => !prev)}
              className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 hover:text-white"
            >
              {channelsExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              <span>Channels</span>
            </button>
            <button
              type="button"
              onClick={onOpenCreateChannel}
              title="Create channel"
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#2E384F]"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {channelsExpanded && (
            <div className="space-y-0.5">
              {regularChannels.map((ch) => (
                <NavLink
                  key={ch._id}
                  to={`/workspace/${ch.workspaceId}/channel/${ch._id}`}
                  onClick={onCloseMobile}
                  className={navLinkClass}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {ch.type === 'private' ? (
                      <Lock className="w-3.5 h-3.5 shrink-0 text-amber-300/80" />
                    ) : (
                      <Hash className="w-3.5 h-3.5 shrink-0 text-indigo-300/80" />
                    )}
                    <span className={`truncate ${!ch.isJoined ? 'opacity-70 italic' : ''}`}>
                      {ch.name}
                    </span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    {!ch.isJoined && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/10 text-slate-300">
                        Join
                      </span>
                    )}
                    {ch.unreadCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-[#5B6EE1] text-white">
                        {ch.unreadCount}
                      </span>
                    )}
                  </span>
                </NavLink>
              ))}
            </div>
          )}
        </div>

        {/* Direct Messages Collapsible Section */}
        <div>
          <div className="flex items-center justify-between px-1.5 mb-1.5">
            <button
              type="button"
              onClick={() => setDmsExpanded((prev) => !prev)}
              className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 hover:text-white"
            >
              {dmsExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              <span>Direct Messages</span>
            </button>
            <button
              type="button"
              onClick={onOpenCreateDm}
              title="New direct message"
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#2E384F]"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {dmsExpanded && (
            <div className="space-y-0.5">
              {dmChannels.map((dm) => {
                const peer = getDmPeer(dm, currentUserId);
                const isGroup = dm.type === 'group_dm';
                const displayName = isGroup ? dm.name : peer?.name || dm.name;

                return (
                  <NavLink
                    key={dm._id}
                    to={`/workspace/${dm.workspaceId}/dm/${dm._id}`}
                    onClick={onCloseMobile}
                    className={navLinkClass}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {isGroup ? (
                        <div className="w-6 h-6 rounded-md bg-indigo-500/25 flex items-center justify-center shrink-0">
                          <Users className="w-3.5 h-3.5 text-indigo-200" />
                        </div>
                      ) : (
                        <UserAvatar user={peer} size="xs" showStatus={true} />
                      )}
                      <span className="truncate">{displayName}</span>
                    </span>
                    <span className="flex items-center gap-1 shrink-0">
                      {peer?.isExternal && (
                        <span className="text-[9px] font-medium px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-200 border border-amber-400/30">
                          Ext
                        </span>
                      )}
                      {dm.unreadCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-[#5B6EE1] text-white">
                          {dm.unreadCount}
                        </span>
                      )}
                    </span>
                  </NavLink>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
