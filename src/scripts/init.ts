import { enableCopyrightCopy } from "./copyright-copy";
import { enableImageProtection } from "./image-protection";
import { enableImageGalleryLightbox } from "./image-gallery-lightbox";
import './platform-comparison-filter';

document.addEventListener("astro:page-load", () => {
    enableImageProtection();
    enableImageGalleryLightbox();

    if (window.location.pathname.startsWith("/blog/")) {
        enableCopyrightCopy();
    }
});


let roseObserver: IntersectionObserver | undefined;
let roseDepthHandler: (() => void) | undefined;
function roseTrack(name: string, params: Record<string, string | number>) {
  // Astro scopes the inline gtag helper locally. Use its existing GA4 queue.
  function enqueue(..._args: unknown[]) {
    (window as Window & { dataLayer?: IArguments[] }).dataLayer?.push(arguments);
  }
  enqueue("event", name, { article_path: location.pathname, ...params });
}
document.addEventListener("click", (event) => {
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("[data-rose-action]") : null;
  if (!link) return;
  const action = link.dataset.roseAction;
  const name = action === "trial" ? "tutorjr_trial_click" : action === "line" ? "diana_line_click" : "learning_plan_click";
  roseTrack(name, { cta_position: "article_context", copy_version: "context-v1" });
});
let trackedBody: HTMLElement | null = null;
function initRoseTracking() {
  const body = document.getElementById("article-body");
  if (body && body === trackedBody) return;
  trackedBody = body;
  roseObserver?.disconnect();
  if (roseDepthHandler) window.removeEventListener("scroll", roseDepthHandler);
  const cards = document.querySelectorAll("[data-rose-cta]");
  if (!cards.length) return;
  roseObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < 0.5) continue;
      const action = (entry.target as HTMLElement).dataset.roseAction;
      roseTrack(action === "trial" ? "tutorjr_trial_view" : "diana_line_view", { cta_position: "article_context", copy_version: "context-v1" });
      roseObserver?.unobserve(entry.target);
    }
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-rose-action="trial"], [data-rose-action="line"]').forEach(link => roseObserver?.observe(link));
  const seen = new Set<number>();
  roseDepthHandler = () => {
    if (!body) return;
    const rect = body.getBoundingClientRect();
    const depth = (window.innerHeight - rect.top) / Math.max(rect.height, 1) * 100;
    for (const milestone of [25, 50, 75, 90]) {
      if (depth >= milestone && !seen.has(milestone)) {
        seen.add(milestone);
        roseTrack("rose_article_depth", { percent_scrolled: milestone });
      }
    }
  };
  window.addEventListener("scroll", roseDepthHandler, { passive: true });
  roseDepthHandler();
}

// Static Astro pages do not dispatch astro:page-load on first render.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initRoseTracking, { once: true });
} else {
  initRoseTracking();
}
document.addEventListener("astro:page-load", initRoseTracking);
