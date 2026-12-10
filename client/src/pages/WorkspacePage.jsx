import { useContext, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { WorkspaceContext } from '../context/WorkspaceContext';
import LoadingSkeleton from '../components/shared/LoadingSkeleton';

export default function WorkspacePage() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const {
    workspaces,
    activeWorkspaceId,
    setActiveWorkspaceId,
    channels,
    loadingWorkspaces,
    loadingChannels,
  } = useContext(WorkspaceContext);

  useEffect(() => {
    if (workspaceId && workspaceId !== activeWorkspaceId) {
      setActiveWorkspaceId(workspaceId);
    }
  }, [workspaceId, activeWorkspaceId, setActiveWorkspaceId]);

  useEffect(() => {
    if (loadingWorkspaces || loadingChannels) return;
    const targetWsId = workspaceId || activeWorkspaceId || workspaces[0]?._id;
    if (!targetWsId) return;

    const wsChannels = channels.filter((c) => c.workspaceId === targetWsId);
    if (wsChannels.length > 0) {
      const preferred =
        wsChannels.find((c) => c.name === 'general') ||
        wsChannels.find((c) => c.type === 'public' || c.type === 'private') ||
        wsChannels[0];

      const path =
        preferred.type === 'dm' || preferred.type === 'group_dm'
          ? `/workspace/${targetWsId}/dm/${preferred._id}`
          : `/workspace/${targetWsId}/channel/${preferred._id}`;
      navigate(path, { replace: true });
    }
  }, [workspaceId, activeWorkspaceId, workspaces, channels, loadingWorkspaces, loadingChannels, navigate]);

  return (
    <div className="p-6 max-w-3xl mx-auto w-full">
      <LoadingSkeleton rows={4} />
    </div>
  );
}
