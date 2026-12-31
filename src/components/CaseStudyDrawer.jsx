import { useEffect } from "react";

export default function CaseStudyDrawer({ project, onClose, onOpenPortal }) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const isPlaceholderGithub = !project.githubUrl || project.githubUrl.startsWith("YOUR_");

  return (
    <div
      className="drawer-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
    >
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <span className="mono-badge">{project.badge}</span>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close case study drawer"
          >
            ✕
          </button>
        </div>

        <h2 id="case-study-title" className="drawer-title">
          {project.title}
        </h2>
        <p className="drawer-tagline">{project.tagline}</p>

        {project.previewImage && (
          <div className="drawer-preview">
            <picture>
              <source srcSet={project.previewImage.replace(/\.(webp|jpg|png)$/i, ".avif")} type="image/avif" />
              <source srcSet={project.previewImage} type="image/webp" />
              <img
                src={project.previewImage.replace(/\.(webp|avif)$/i, ".jpg")}
                alt={`${project.title} visual showcase`}
                width="1200"
                height="675"
                loading="lazy"
                decoding="async"
              />
            </picture>
          </div>
        )}

        <div className="drawer-actions">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Live Demo ↗
            </a>
          )}
          {!project.liveUrl && project.portalId && (
            <button
              type="button"
              onClick={() => onOpenPortal?.(project.portalId)}
              className="btn-primary"
            >
              Launch Interactive Demo ↗
            </button>
          )}
          {isPlaceholderGithub ? (
            <a
              href="https://github.com/gauswamiashih"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              GitHub Profile ↗
            </a>
          ) : (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              GitHub ⌥
            </a>
          )}
        </div>

        <div className="drawer-section">
          <h3 className="drawer-label">Problem → Solution → Impact</h3>
          <ul className="case-study-list">
            <li>
              <span className="case-key">Problem</span>
              <span className="case-val">{project.caseStudy.problem}</span>
            </li>
            <li>
              <span className="case-key">Solution</span>
              <span className="case-val">{project.caseStudy.solution}</span>
            </li>
            <li>
              <span className="case-key">Impact</span>
              <span className="case-val">{project.caseStudy.impact}</span>
            </li>
          </ul>
        </div>

        <div className="drawer-section">
          <h3 className="drawer-label">Tech Stack</h3>
          <div className="tag-list">
            {project.tech.map((t) => (
              <span key={t} className="tech-tag">
                {t}
              </span>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
