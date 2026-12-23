/**
 * Promptition — Home Page
 * pages/home.js
 */

import { initApp } from "../core/app.js";
import { getCollection } from "../core/config.js";
import { icon, escapeHtml, render } from "../utils/dom.js";
import { fetchCollection, featured, fetchCounts } from "../utils/data.js";
import { card, wireFavorites, wireCardActions } from "../components/card.js";
import { initCopyButtons } from "../components/copy.js";
import { t } from "../core/i18n.js";

const HIGHLIGHT_TYPES = ["models", "tools", "loras"];

async function loadHighlights() {
  for (const type of HIGHLIGHT_TYPES) {
    const target = document.querySelector(`[data-highlights="${type}"]`);
    if (!target) continue;
    const { items } = await fetchCollection(type).catch(() => ({ items: [] }));
    const picks = featured(items, 4);
    render(target, picks.map((item) => card(item, type)).join(""));
    wireFavorites(target);
    wireCardActions(target);
  }
}

async function loadTutorials() {
  const target = document.querySelector("[data-highlights=tutorials]");
  if (!target) return;
  const { items } = await fetchCollection("tutorials").catch(() => ({ items: [] }));
  const picks = featured(items, 3);
  render(
    target,
    picks
      .map(
        (item) => `
        <article class="card" data-type="tutorials" data-id="${escapeHtml(item.id)}">
          <div class="card-body">
            <div class="card-tags">${[item.category, item.difficulty]
              .filter(Boolean)
              .map((t) => `<span class="badge badge-default">${escapeHtml(t)}</span>`)
              .join("")}</div>
            <h3 class="card-title"><a href="tutorial.html?id=${encodeURIComponent(item.id)}">${escapeHtml(item.title)}</a></h3>
            <p class="card-desc">${escapeHtml(item.description || item.summary || "")}</p>
            <div class="card-meta">
              <span class="meta-item">${icon("i-clock")}${escapeHtml(item.readTime)}</span>
              <span class="meta-item">${icon("i-user")}${escapeHtml(item.author || "")}</span>
            </div>
          </div>
        </article>`
      )
      .join("")
  );
}

const CATEGORY_ICONS = {
  models: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 7V4M14 7V4M10 20v-3M14 20v-3M7 10H4M7 14H4M20 10h-3M20 14h-3"/>',
  tools: '<path d="M14.5 6.5a4 4 0 0 1 5.6-3.6l-3 3 1.4 2.8 3-1.2a4 4 0 0 1-5.2 4L7 21a2.1 2.1 0 0 1-3-3l9.5-9.5a4 4 0 0 1 1-2Z"/>',
  loras: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  prompts: '<path d="M5 4h14v12H9l-4 4V4Z"/><path d="M8.5 8.5h7M8.5 12h4"/>',
  styles: '<circle cx="12" cy="12" r="8.5"/><circle cx="8.5" cy="10" r="1.3"/><circle cx="15.5" cy="9" r="1.3"/><path d="M12 20.5c-1.5-2 .5-3.5 2.5-3.5H18"/>',
  workflows: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="12" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8.2 7.2 15.8 11M8.2 16.8 15.8 13"/>',
  tutorials: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 18V5.5M8 7h8"/>',
  datasets: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
  nodes: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/><path d="M10.5 7h4a3 3 0 0 1 3 3v3.5M13.5 17H10a3 3 0 0 1-3-3v-3.5"/>',
};
function categoryIcon(type) {
  return `<svg class="cat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CATEGORY_ICONS[type] || CATEGORY_ICONS.prompts}</svg>`;
}

function loadCategories() {
  const target = document.querySelector("[data-categories]");
  if (!target) return;
  const types = [
    "models", "tools", "loras", "prompts",
    "styles", "workflows", "tutorials", "datasets", "nodes",
  ];
  render(
    target,
    types
      .map((type) => {
        const config = getCollection(type);
        return `
        <a class="card-tile" href="${config.path}">
          <span class="card-tile-icon">${categoryIcon(type)}</span>
          <h3>${escapeHtml(config.label)}</h3>
          <p>${escapeHtml(config.description)}</p>
          <span class="card-tile-count" data-cat-count="${type}">${icon("i-arrow-right")} ${escapeHtml(t("Browse"))}</span>
        </a>`;
      })
      .join("")
  );
}

async function loadStats() {
  const targets = document.querySelectorAll("[data-stats]");
  if (!targets.length) return;
  const counts = await fetchCounts().catch(() => ({ total: 0 }));
  const statEls = document.querySelectorAll("[data-stat]");
  statEls.forEach((el) => {
    const key = el.dataset.stat;
    el.textContent = key === "total" ? String(counts.total || 0) : String(counts[key] || 0);
  });
}

async function bootHome() {
  await initApp();
  initCopyButtons();
  loadCategories();
  loadHighlights();
  loadTutorials();
  loadStats();
}

bootHome();
