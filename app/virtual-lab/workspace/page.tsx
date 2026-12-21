import type { Metadata } from 'next';
import { WorkspaceView } from '@/components/virtual-lab/WorkspaceView';

export const metadata: Metadata = {
  title: 'My Workspace | SRTRONIX Virtual Lab',
  description:
    'Manage and reload saved SRTRONIX Virtual Lab instrument configurations stored in your browser.',
};

export default function WorkspacePage() {
  return <WorkspaceView />;
}
