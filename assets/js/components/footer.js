/**
 * Promptition — Footer Controller
 * components/footer.js
 *
 * Fills in the dynamic bits of the footer: current year, data updated date
 * and collection counts shown as subtle meta text.
 */

import { CONFIG } from "../core/config.js";
import { qs } from "../utils/dom.js";
import { fetchCounts } from "../utils/data.js";
import { t } from "../core/i18n.js";

/**
 * Rebuild the footer bottom line with bidi-isolated parts. The static markup
 * puts data-i18n on a span that also holds the year and brand name, so the
 * translation pass would wipe them and scramble the number/brand order in
 * RTL. Inner translatable spans keep language toggling working.
 */
function renderFooterBottom() {
  const bottom = qs(".footer-bottom");
  if (!bottom) return;
  bottom.innerHTML = `
    <span>© <bdi data-year>${new Date().getFullYear()}</bdi>
      <bdi><strong>${CONFIG.site.name}</strong></bdi>
      <span aria-hidden="true">·</span>
      <span data-i18n="Built for the diffusion community.">${t("Built for the diffusion community.")}</span></span>
    <span><bdi data-total-items>0</bdi>
      <span data-i18n="resources indexed">${t("resources indexed")}</span>
      <span aria-hidden="true">·</span>
      <bdi data-updated>${CONFIG.site.name}</bdi></span>`;
}

/** Inject the current year into any [data-year] element. */
export function initFooter() {
  renderFooterBottom();

  const year = qs("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  const updated = qs("[data-updated]");
  const counts = qs("[data-total-items]");
  if (!updated && !counts) return;

  fetchCounts()
    .then((c) => {
      if (updated) updated.textContent = CONFIG.site.name;
      if (counts) counts.textContent = String(c.total || 0);
    })
    .catch(() => {
      /* silent — footer meta is decorative */
    });
}
