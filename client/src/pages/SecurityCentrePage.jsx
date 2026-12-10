import { useState, useEffect, useCallback, useContext } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ShieldCheck, ShieldAlert, Globe, ExternalLink, ArrowUpRight } from 'lucide-react';
import api from '../services/api';
import { WorkspaceContext } from '../context/WorkspaceContext';
import UserAvatar from '../components/shared/UserAvatar';
import ExternalUserBadge from '../components/security/ExternalUserBadge';
import LoadingSkeleton from '../components/shared/LoadingSkeleton';
import EmptyState from '../components/shared/EmptyState';
import { SecurityIllustration } from '../components/shared/Illustrations';
import { formatDateShort } from '../utils/formatters';

const REPORT_STATUS_STYLE = {
  Open: 'bg-rose-50 text-rose-700 border-rose-200',
  'Under Review': 'bg-amber-50 text-amber-800 border-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Dismissed: 'bg-slate-100 text-slate-600 border-slate-200',
};

const REPORT_STRIPE = {
  Open: 'border-l-4 border-l-rose-500',
  'Under Review': 'border-l-4 border-l-amber-400',
  Resolved: 'border-l-4 border-l-emerald-500',
  Dismissed: 'border-l-4 border-l-slate-300',
};

export default function SecurityCentrePage() {
  const { activeWorkspaceId } = useContext(WorkspaceContext);
  const [reports, setReports] = useState([]);
  const [externalUsers, setExternalUsers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadSecurityData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/security/reports', {
        params: {
          workspaceId: activeWorkspaceId || undefined,
          status: statusFilter || undefined,
        },
      });
      setReports(data.reports || []);
      setExternalUsers(data.externalUsers || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load Security Centre');
    } finally {
      setLoading(false);
    }
  }, [activeWorkspaceId, statusFilter]);

  useEffect(() => {
    loadSecurityData();
  }, [loadSecurityData]);

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await api.patch(`/security/reports/${id}`, { status: nextStatus });
      toast.success(`Report marked ${nextStatus}`);
      loadSecurityData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update report status');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F4F6FA]">
      <div className="max-w-5xl mx-auto px-5 py-6 space-y-6">
        <div className="bg-white border border-amber-200 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <SecurityIllustration className="w-16 h-16 shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold text-[#1E2430]">Security Centre</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  {externalUsers.length} External · {reports.length} Reports
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                Visibility into external collaborators, link caution notices, and user-submitted message reports.
              </p>
            </div>
          </div>
        </div>

        {/* Guidance Banner */}
        <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex items-start gap-3">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 leading-relaxed">
            <span className="font-semibold">Awareness First: </span>
            Harbor highlights external participants and previews external domains before opening links. External links are not automatically flagged as malicious, so always verify the domain and sender context.
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <>
            {/* External Collaborators Directory */}
            <section className="bg-white border border-[#E2E6EF] rounded-xl p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between border-b border-[#E2E6EF] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                    <Globe className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-semibold text-[#1E2430]">
                    External Collaborators in Workspace
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#64748B]">
                  {externalUsers.length} external {externalUsers.length === 1 ? 'account' : 'accounts'}
                </span>
              </div>

              {externalUsers.length === 0 ? (
                <p className="text-xs text-[#64748B] py-2">
                  No external organisation accounts are members of this workspace.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {externalUsers.map((ext) => (
                    <div
                      key={ext._id}
                      className="p-3.5 rounded-lg border border-amber-200/80 bg-amber-50/30 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar user={ext} size="md" showStatus={true} />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#1E2430] truncate">
                            {ext.name}
                          </div>
                          <div className="text-[11px] text-[#64748B] truncate">{ext.email}</div>
                          <div className="text-[11px] text-[#64748B] truncate">
                            {ext.roleTitle}
                          </div>
                        </div>
                      </div>
                      <ExternalUserBadge organization={ext.organization} />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Submitted Security Reports */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#1E2430]">
                  Submitted Message Reports ({reports.length})
                </h2>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded-lg border border-[#E2E6EF] bg-white text-[#1E2430]"
                >
                  <option value="">All Statuses</option>
                  <option value="Open">Open</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Dismissed">Dismissed</option>
                </select>
              </div>

              {reports.length === 0 ? (
                <EmptyState
                  illustration={SecurityIllustration}
                  title="No security reports found"
                  description="Use the report icon on any message to flag suspicious links or unexpected requests."
                />
              ) : (
                <div className="space-y-3">
                  {reports.map((report) => {
                    const msg = report.messageId;
                    const ch = msg?.channelId;
                    const msgUrl = ch
                      ? ch.type === 'dm' || ch.type === 'group_dm'
                        ? `/workspace/${ch.workspaceId}/dm/${ch._id}?messageId=${msg._id}`
                        : `/workspace/${ch.workspaceId}/channel/${ch._id}?messageId=${msg._id}`
                      : '#';

                    return (
                      <div
                        key={report._id}
                        className={`bg-white border border-[#E2E6EF] rounded-xl p-4 space-y-3 shadow-sm ${
                          REPORT_STRIPE[report.status] || REPORT_STRIPE.Open
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center flex-wrap gap-2">
                              <span className="text-xs font-semibold text-[#1E2430]">
                                {report.reason}
                              </span>
                              {msg?.senderId?.isExternal && (
                                <ExternalUserBadge
                                  organization={msg.senderId.organization}
                                  compact
                                />
                              )}
                              <span className="text-[11px] text-[#64748B]">
                                Reported {formatDateShort(report.createdAt)} by{' '}
                                {report.reportedBy?.name}
                              </span>
                            </div>
                            {report.description && (
                              <p className="text-xs text-[#475569]">{report.description}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={report.status}
                              onChange={(e) => handleStatusChange(report._id, e.target.value)}
                              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                                REPORT_STATUS_STYLE[report.status] || REPORT_STATUS_STYLE.Open
                              }`}
                            >
                              <option value="Open">Open</option>
                              <option value="Under Review">Under Review</option>
                              <option value="Resolved">Resolved</option>
                              <option value="Dismissed">Dismissed</option>
                            </select>

                            {ch && (
                              <Link
                                to={msgUrl}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#EEF2FF] text-[#4338CA] hover:bg-[#E0E7FF]"
                              >
                                <span>Inspect</span>
                                <ArrowUpRight className="w-3 h-3" />
                              </Link>
                            )}
                          </div>
                        </div>

                        {report.flaggedUrl && (
                          <div className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs text-amber-800">
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            <span className="break-all">Flagged URL: {report.flaggedUrl}</span>
                          </div>
                        )}

                        {msg && (
                          <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E6EF] text-xs">
                            <div className="text-[11px] font-medium text-[#64748B] mb-1">
                              Message from {msg.senderId?.name} in #{ch?.name}
                            </div>
                            <p className="text-[#1E2430]">{msg.content}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
