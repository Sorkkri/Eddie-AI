import Image from "next/image";
import Link from "next/link";
import { projects } from "@/data/projects";

export default function Home() {
  return (
    <main>
      <section className="hero">
        <Image
          src="/images/studio-hero.png"
          alt="Eddie AI Studio cinematic workspace"
          fill
          priority
          sizes="100vw"
          className="heroImage"
        />
        <div className="heroVeil" />
        <div className="container heroContent">
          <p className="eyebrow">Eddie AI Studio</p>
          <h1>AI 创作工作室</h1>
          <p className="heroLead">
            以电影感影像、商业视觉和自动化工作流，构建高级、克制、可交付的 AI 创作系统。
          </p>
          <Link className="primaryLink" href="#portfolio">
            查看作品
          </Link>
        </div>
      </section>

      <section id="portfolio" className="section container">
        <div className="sectionHeader">
          <p className="eyebrow">Selected Works</p>
          <h2>作品集</h2>
        </div>
        <div className="projectGrid">
          {projects.map((project) => (
            <Link className="projectCard" href={`/portfolio/${project.slug}`} key={project.slug}>
              <span className="projectMeta">
                {project.category} / {project.year}
              </span>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <span className="cardAction">进入详情</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
