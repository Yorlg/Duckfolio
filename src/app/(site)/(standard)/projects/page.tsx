import { Projects } from '@/features/projects/Projects';
import { getConfig } from '@/features/settings/server/config';

export default function ProjectsPage() {
  const config = getConfig();

  return <Projects projectSections={config.projectSections || []} />;
}
