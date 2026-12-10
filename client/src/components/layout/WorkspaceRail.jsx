import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Bell,
  Bookmark,
  Search,
  ShieldCheck,
  Settings,
  LogOut,
} from 'lucide-react';
import HarborLogo from '../../assets/HarborLogo';
import UserAvatar from '../shared/UserAvatar';
import { getInitials } from '../../utils/formatters';

const WORKSPACE_COLORS = ['#5B6EE1', '#2D8A7B', '#B45309', '#7C3AED'];

export default function WorkspaceRail({
  workspaces = [],
  activeWorkspaceId,
  onSelectWorkspace,
  user,
  unreadNotificationsCount = 0,
  focusPendingCount = 0,
  defaultChannelPath = '/focus',
  onLogout,
}) {
  const navigate = useNavigate();

  const handleWorkspaceSwitch = (wsId) => {
    onSelectWorkspace(wsId);
    navigate(`/workspace/${wsId}`);
  };

  return (
    <aside
      aria-label="Workspace rail"
      className="w-16 shrink-0 bg-[#171E2E] text-white flex flex-col items-center py-3.5 justify-between select-none border-r border-[#101522]"
    >
      <div className="flex flex-col items-center gap-3 w-full">
        <NavLink
          to={defaultChannelPath}
          title="Harbor Workspace"
          className="p-0.5 rounded-xl hover:scale-105 transition-transform"
        >
          <HarborLogo className="w-8 h-8" />
        </NavLink>

        <div className="w-7 h-px bg-white/10" />

        {/* Workspace Switcher Icons */}
        <div className="flex flex-col items-center gap-2.5 w-full">
          {workspaces.map((ws, idx) => {
            const isActive = ws._id === activeWorkspaceId;
            const bgColor = WORKSPACE_COLORS[idx % WORKSPACE_COLORS.length];
            return (
              <button
                key={ws._id}
                type="button"
                onClick={() => handleWorkspaceSwitch(ws._id)}
                title={ws.name}
                style={isActive ? { backgroundColor: bgColor } : undefined}
                className={`relative w-9 h-9 rounded-xl flex items-center justify-center text-xs font-semibold transition-all ${
                  isActive
                    ? 'text-white ring-2 ring-white/40 shadow-sm'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                }`}
              >
                {getInitials(ws.name)}
                {isActive && (
                  <span className="absolute -left-3 top-2 bottom-2 w-1 rounded-r bg-white" />
                )}
              </button>
            );
          })}
        </div>

        <div className="w-7 h-px bg-white/10 my-0.5" />

        {/* Quick Global Section Icons */}
        <nav className="flex flex-col items-center gap-1.5 w-full px-2">
          <NavLink
            to={defaultChannelPath}
            title="Home"
            className={({ isActive }) =>
              `w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                isActive
                  ? 'bg-[#5B6EE1]/25 text-indigo-200 ring-1 ring-[#5B6EE1]/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <Home className="w-4 h-4" />
          </NavLink>

          <NavLink
            to="/activity"
            title="Activity"
            className={({ isActive }) =>
              `relative w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                isActive
                  ? 'bg-[#5B6EE1]/25 text-indigo-200 ring-1 ring-[#5B6EE1]/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-[#171E2E]" />
            )}
          </NavLink>

          <NavLink
            to="/focus"
            title="Focus Centre"
            className={({ isActive }) =>
              `relative w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                isActive
                  ? 'bg-[#5B6EE1]/25 text-indigo-200 ring-1 ring-[#5B6EE1]/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <Bookmark className="w-4 h-4" />
            {focusPendingCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-[#171E2E]" />
            )}
          </NavLink>

          <NavLink
            to="/search"
            title="Smart Search"
            className={({ isActive }) =>
              `w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                isActive
                  ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <Search className="w-4 h-4" />
          </NavLink>

          <NavLink
            to="/security"
            title="Security Centre"
            className={({ isActive }) =>
              `w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                isActive
                  ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <ShieldCheck className="w-4 h-4" />
          </NavLink>
        </nav>
      </div>

      <div className="flex flex-col items-center gap-2">
        <NavLink
          to="/settings"
          title="Settings"
          className={({ isActive }) =>
            `w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
              isActive
                ? 'bg-white/15 text-white'
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            }`
          }
        >
          <Settings className="w-4 h-4" />
        </NavLink>

        <button
          type="button"
          onClick={onLogout}
          title="Sign out"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>

        <NavLink to="/settings" title={`${user?.name || 'Profile'} (${user?.status || 'online'})`}>
          <UserAvatar user={user} size="sm" showStatus={true} />
        </NavLink>
      </div>
    </aside>
  );
}
