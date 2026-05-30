import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, getRelatedProjects, projects } from "@/data/projects";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug
  }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    return {
      title: "Project Not Found | Eddie AI Studio"
    };
  }

  return {
    title: `${project.title} | Eddie AI Studio`,
    description: project.summary
  };
}

export default async function PortfolioDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    notFound();
  }

  const relatedProjects = getRelatedProjects(project.slug);

  return (
    <main>
      <section className="detailHero">
        <Image
          src={project.coverImage}
          alt={`${project.title} cover`}
          fill
          priority
          sizes="100vw"
          className="heroImage"
        />
        <div className="heroVeil" />
        <div className="container detailHeroContent">
          <Link className="backLink" href="/">
            返回作品集
          </Link>
          <p className="eyebrow">
            {project.category} / {project.year}
          </p>
          <h1>{project.title}</h1>
          <p className="heroLead">{project.summary}</p>
          <div className="metricRow">
            {project.metrics.map((metric) => (
              <span key={metric}>{metric}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="section container detailLayout">
        <aside className="toolPanel">
          <p className="eyebrow">Tool Stack</p>
          <div className="toolList">
            {project.tools.map((tool) => (
              <span key={tool}>{tool}</span>
            ))}
          </div>
        </aside>

        <div className="storyStack">
          <DetailBlock title="项目背景" content={project.background} />
          <DetailBlock title="创作目标" content={project.goal} />

          <section className="contentBlock">
            <p className="eyebrow">Process</p>
            <h2>流程</h2>
            <ol className="processList">
              {project.process.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="contentBlock">
            <p className="eyebrow">Outcome</p>
            <h2>成果</h2>
            <div className="outcomeGrid">
              {project.outcomes.map((outcome) => (
                <p key={outcome}>{outcome}</p>
              ))}
            </div>
          </section>
        </div>
      </section>

      <section className="section container">
        <div className="sectionHeader">
          <p className="eyebrow">Related Works</p>
          <h2>相关作品</h2>
        </div>
        <div className="projectGrid relatedGrid">
          {relatedProjects.map((related) => (
            <Link className="projectCard" href={`/portfolio/${related.slug}`} key={related.slug}>
              <span className="projectMeta">
                {related.category} / {related.year}
              </span>
              <h3>{related.title}</h3>
              <p>{related.summary}</p>
              <span className="cardAction">查看案例</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

function DetailBlock({ title, content }: { title: string; content: string }) {
  return (
    <section className="contentBlock">
      <p className="eyebrow">{title}</p>
      <h2>{title}</h2>
      <p>{content}</p>
    </section>
  );
}
