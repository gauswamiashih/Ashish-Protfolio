import kb from "../../data/ashish-kb.json";

export const PROFILE = {
  name: kb.name,
  alternateName: kb.alternateName,
  role: kb.role,
  status: kb.availability,
  headline: "Software Engineer building AI-driven, secure, full-stack products that ship fast.",
  email: kb.links.email,
  resumeUrl: kb.links.resume,
  githubUrl: kb.links.github,
  linkedinUrl: kb.links.linkedin,
  credlyUrl: kb.links.credly,
  location: kb.location,
  education: kb.educationDetails,
};

export const NAV_LINKS = [
  { id: "projects", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export const PROOF_STRIP = [
  { value: "2nd Place", label: "Hackathon Winner", detail: "TechVerse 2026 · April 2026" },
  { value: "10 Badges", label: "Google Cloud Skill Badges", detail: "GKE · Vision · Speech-to-Text" },
  { value: "B.Tech CE", label: "Ganpat University", detail: "U.V. Patel College of Engineering" },
  {
    value: `${kb.projects.filter((p) => Boolean(p.liveUrl)).length}+ Apps`,
    label: "Live Deployed Products",
    detail: "Production on Vercel",
  },
];

export const SKILL_GROUPS = [
  {
    title: "Engineering & Full-Stack",
    subtitle: "Frontend, APIs & Relational Data",
    items: kb.skills.engineering,
  },
  {
    title: "AI/ML & Data",
    subtitle: "AI Agents, Vision, Speech & Prototyping",
    items: kb.skills.ai_ml,
  },
  {
    title: "Cloud & Cybersecurity",
    subtitle: "GKE, IAM, Security & Hardening",
    items: kb.skills.cloud_security,
  },
];

export const PROJECT_FILTERS = ["All", "AI / ML", "Full-Stack", "Civic / Agri-Tech", "UI / Frontend"];

export const PROJECTS = kb.projects.map((project) => ({
  id: project.id,
  title: project.name,
  tagline: project.summary,
  categories: project.categories || [],
  badge: project.badge || "Project",
  liveUrl: project.liveUrl || null,
  githubUrl: project.githubUrl || "",
  previewImage: project.previewImage || null,
  tech: project.tech || [],
  caseStudy: {
    problem: project.problem,
    solution: project.solution,
    impact: project.impact,
  },
}));

export const HIGHLIGHTS = kb.highlights;

export const INTERNSHIPS = [
  {
    company: "Pynexia Technology",
    role: "Artificial Intelligence Intern",
    status: "Completed · Nov–Dec 2026",
    summary:
      "Completed 1-month Artificial Intelligence Internship (20 Nov – 20 Dec 2026) implementing Classical AI foundations, State-Space Search (BFS, A*), Rule-Based Systems, and Minimax Game AI in Python.",
    repoUrl: "https://github.com/gauswamiashih/Pynexia",
    certificateUrl:
      "https://drive.google.com/file/d/1_Tn_oeWdpE7uAK_neJKC80MbPYBSpKhu/view?usp=drivesdk",
  },
  {
    company: "SWYNEX",
    role: "Data Science & ML Pipeline Intern",
    status: "Active",
    summary: "Building end-to-end EDA, feature engineering, and leak-free scikit-learn preprocessing pipelines on Telco Customer Churn data.",
    repoUrl: "https://github.com/gauswamiashih/SWYNEX-Dataset-Exploration-Preprocessing",
  },
];

export const CERTIFICATIONS = [
  {
    title: "AI Internship Certificate (1 Month)",
    issuer: "Pynexia Technology (Nov–Dec 2026 · ISO 9001:2015)",
    link: "https://drive.google.com/file/d/1_Tn_oeWdpE7uAK_neJKC80MbPYBSpKhu/view?usp=drivesdk",
  },
  {
    title: "Certified LLM Security Professional (CLLMSP)",
    issuer: "Red Team Leaders",
    link: "https://drive.google.com/file/d/1xlaFwDrUHWNfEhDnaNQ2lMFtffuzlwqN/view?usp=drive_link",
  },
  {
    title: "2nd Position — Cyber Hackathon",
    issuer: "UVPCE / Ganpat University TechVerse 2026",
    link: "https://drive.google.com/file/d/1sTe9kr1RO046HAJnqFF-FnhG_K97x19-/view?usp=drivesdk",
  },
  {
    title: "Gen AI on AWS",
    issuer: "AWS Student Builder Groups, Ganpat University",
    link: "https://drive.google.com/file/d/13Lih68iN1IrwwpOMOXkhl_mOPLQIyujH/view?usp=drivesdk",
  },
  {
    title: "10 Google Cloud Skill Badges",
    issuer: "Google Cloud Arcade Facilitator (Credly)",
    link: kb.links.credly,
  },
];
