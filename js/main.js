/* ══════════════════════════════════════════════════════════
   SIMCON — Interacciones de UI
   ══════════════════════════════════════════════════════════ */

/* ── Navbar scroll ───────────────────────────────────────── */
const navbar = document.querySelector(".navbar");
window.addEventListener("scroll", () => {
  navbar.style.boxShadow =
    window.scrollY > 30 ? "0 2px 16px rgba(26,82,118,.14)" : "";
});

/* ── Hamburger menu ─────────────────────────────────────── */
const hamburger = document.querySelector(".hamburger");
const navLinks = document.querySelector(".navbar__links");
const navCta = document.querySelector(".navbar__cta");

hamburger?.addEventListener("click", () => {
  const open = navLinks.classList.toggle("mobile-open");
  hamburger.setAttribute("aria-expanded", open);
  if (navCta) navCta.classList.toggle("mobile-open", open);
});

document.querySelectorAll(".navbar__links a").forEach((a) => {
  a.addEventListener("click", () => {
    navLinks.classList.remove("mobile-open");
    if (navCta) navCta.classList.remove("mobile-open");
  });
});

/* ── Segment tabs ───────────────────────────────────────── */
document.querySelectorAll(".segment-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.target;
    document
      .querySelectorAll(".segment-tab")
      .forEach((t) => t.classList.remove("active"));
    document
      .querySelectorAll(".segment-panel")
      .forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(target)?.classList.add("active");
  });
});

/* ── FAQ accordion ──────────────────────────────────────── */
document.querySelectorAll(".faq-question").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.closest(".faq-item");
    const wasOpen = item.classList.contains("open");
    document
      .querySelectorAll(".faq-item.open")
      .forEach((i) => i.classList.remove("open"));
    if (!wasOpen) item.classList.add("open");
  });
});

/* ── Scroll animations ──────────────────────────────────── */
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("visible");
    });
  },
  { threshold: 0.15 },
);

document.querySelectorAll(".anim").forEach((el) => io.observe(el));

/* ── Smooth anchor scroll ───────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href").slice(1);
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

/* ── Mobile nav styles injected ─────────────────────────── */
(function injectMobileNavStyles() {
  const s = document.createElement("style");
  s.textContent = `
    @media (max-width: 768px) {
      .navbar__links.mobile-open {
        display: flex; flex-direction: column; gap: 0;
        position: fixed; top: 68px; left: 0; right: 0;
        background: rgba(255,255,255,.98); border-bottom: 1px solid #e0eaf3;
        padding: .5rem 0; z-index: 998;
      }
      .navbar__links.mobile-open li a {
        display: block; padding: .9rem 1.5rem;
        border-bottom: 1px solid #f0f4f8; font-size: 1rem;
      }
      .navbar__cta.mobile-open {
        display: block; margin: .5rem 1.5rem 1rem;
        text-align: center;
      }
    }`;
  document.head.appendChild(s);
})();
