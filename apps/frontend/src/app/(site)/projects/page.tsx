import ProjectsGrid from '../../../components/ProjectsGrid';
import { getProjects } from '@/lib/projects';
import { pageMeta } from '@/lib/seo';

export const revalidate = 300;

export const metadata = pageMeta({
  title: 'Projects',
  description:
    'Computer vision, robotics and machine learning systems built by Senvis Labs: what each one does, how it is built and what it achieved.',
  path: '/projects',
});

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="relative w-full flex flex-col items-center px-6 md:px-10">
      <div className="relative z-10 container-site flex flex-col items-start gap-10 pt-16 md:pt-24 pb-24 md:pb-32">
        <ProjectsGrid projects={projects.map(({ updatedAt, ...p }) => p)}>
          <h1 className="h-page">Projects</h1>
          <p className="lead animate-fade-in-delay-1">
            Systems we have designed and built in computer vision, robotics and machine learning.
            Open a project to see the problem, the architecture and the results.
          </p>
        </ProjectsGrid>
      </div>
    </div>
  );
}
