export type Project = {
  slug: string;
  title: string;
  year: string;
  category: string;
  summary: string;
  coverImage: string;
  background: string;
  goal: string;
  tools: string[];
  process: string[];
  outcomes: string[];
  metrics: string[];
};

export const projects: Project[] = [
  {
    slug: "ai-brand-films",
    title: "AI Brand Films",
    year: "2026",
    category: "AI Video / Brand System",
    summary: "为高端品牌打造可复用的 AI 影像语言，从视觉设定到短片成片形成完整工作流。",
    coverImage: "/images/studio-hero.png",
    background:
      "品牌希望在发布期快速产出电影感内容，同时保持统一的视觉气质、镜头节奏和高端科技表达。",
    goal:
      "建立一套可扩展的 AI 影像制作方法，让概念片、社媒短视频和产品氛围片共享同一套美学规则。",
    tools: ["Midjourney", "Runway", "After Effects", "DaVinci Resolve", "Photoshop"],
    process: [
      "拆解品牌关键词，建立黑金、金属、低照度与微光边缘的视觉字典。",
      "用分镜板控制镜头距离、运动方向和材质细节，避免随机生成带来的风格漂移。",
      "在剪辑阶段统一光比、颗粒、节奏和声画转场，让 AI 素材进入可交付的商业片状态。"
    ],
    outcomes: [
      "形成 12 条短视频资产和一套可复用提示词模板。",
      "统一了品牌在新品发布、官网首屏和社媒内容中的视觉识别。",
      "把单条概念片试错周期从数天压缩到数小时。"
    ],
    metrics: ["12 videos", "4 format ratios", "1 reusable style bible"]
  },
  {
    slug: "commerce-ai-portraits",
    title: "Commerce AI Portraits",
    year: "2026",
    category: "AI Photography / E-commerce",
    summary: "面向商业产品和人物肖像的 AI 摄影管线，服务电商封面、广告图和活动页视觉。",
    coverImage: "/images/studio-hero.png",
    background:
      "传统拍摄成本高、排期慢，客户需要在短时间内测试多套人群、场景和光线方向。",
    goal:
      "用 AI 生成和后期精修结合的方式，快速构建具有真实摄影质感的商业视觉资产。",
    tools: ["Flux", "ComfyUI", "Lightroom", "Photoshop", "Figma"],
    process: [
      "先定义产品卖点和目标客群，再反推模特气质、道具和环境光。",
      "通过节点工作流稳定人物姿态、材质反射和产品主体比例。",
      "最后统一肤色、暗部层次和商品边缘，保证电商页面中缩略图也清晰有力。"
    ],
    outcomes: [
      "交付多组可 A/B 测试的主图方向。",
      "让产品图从单一展示升级为可讲故事的商业场景。",
      "建立了从生成、筛选、精修到页面落位的标准流程。"
    ],
    metrics: ["30+ visual directions", "3 lighting systems", "2x faster iteration"]
  },
  {
    slug: "studio-automation-system",
    title: "Studio Automation System",
    year: "2026",
    category: "AI Workflow / Operations",
    summary: "为个人 AI 工作室设计的自动化系统，连接需求、素材、提示词、审稿和交付。",
    coverImage: "/images/studio-hero.png",
    background:
      "个人工作室同时处理多个创意项目时，容易在素材版本、客户反馈和交付节点上损耗精力。",
    goal:
      "搭建一套轻量但可靠的工作流，让创意判断留给人，把重复整理、命名和交付检查交给系统。",
    tools: ["Notion", "Make", "OpenAI API", "Google Drive", "Vercel"],
    process: [
      "梳理从需求输入到成片交付的所有节点，标记高重复、低创意含量的动作。",
      "用自动化触发器生成任务、归档素材、同步状态，并保留人工确认点。",
      "把提示词、版本说明和客户反馈沉淀为可检索的项目知识库。"
    ],
    outcomes: [
      "减少素材整理和状态同步的手工操作。",
      "让项目复盘、报价和二次创作都有记录可追溯。",
      "为后续引入更多 AI Agent 留出清晰接口。"
    ],
    metrics: ["5 automated handoffs", "1 project memory", "40% admin time saved"]
  },
  {
    slug: "cinematic-portfolio-site",
    title: "Cinematic Portfolio Site",
    year: "2026",
    category: "Web Design / Personal Brand",
    summary: "Eddie AI 工作室个人作品网站，以黑金科技感承载作品案例、服务定位和个人品牌。",
    coverImage: "/images/studio-hero.png",
    background:
      "个人品牌需要一个比社媒主页更稳定的展示空间，能够呈现 AI 创作的深度、流程和审美一致性。",
    goal:
      "让访客在第一页就感受到高级、克制、可信的 AI 创作能力，并能快速进入每个案例的详情。",
    tools: ["Next.js", "TypeScript", "CSS", "Vercel", "AI Image Generation"],
    process: [
      "以作品数据为中心构建页面，避免每个案例散落成难维护的静态内容。",
      "用暗场、金色细线、留白和大幅封面形成电影海报式节奏。",
      "兼顾移动端阅读顺序和桌面端视觉冲击，让案例页既能扫读也能深读。"
    ],
    outcomes: [
      "完成动态作品详情页和相关作品推荐。",
      "建立可持续扩展的 projects 数据结构。",
      "为 GitHub 与 Vercel 部署准备好工程基础。"
    ],
    metrics: ["Dynamic routes", "Responsive layout", "Vercel ready"]
  }
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getRelatedProjects(slug: string) {
  return projects.filter((project) => project.slug !== slug).slice(0, 3);
}
