import { setupProjectPreviews } from './project-previews.js';
import { initializeLocale, text } from './i18n.js';

const pages = ['garden', 'work', 'about', 'contact'];
const views = [...document.querySelectorAll('[data-page-view]')];
const links = [...document.querySelectorAll('[data-page-link]')];
const garden = document.getElementById('garden');
let currentPage;

// Each view names itself in the tab, the history list and shared links.
function syncTitle() {
  const name = text('site.name');
  document.title = currentPage && currentPage !== 'garden' ? `${text(`page.${currentPage}`)} · ${name}` : name;
}

function showPage({ focus = true } = {}) {
  const requested = window.location.hash.slice(1);
  // Leave the skip-link's target to native anchor behavior.
  if (requested === 'page-content' && currentPage) return;
  const page = pages.includes(requested) ? requested : 'garden';
  if (page === currentPage) return;
  currentPage = page;
  document.body.dataset.page = page;
  syncTitle();
  for (const view of views) {
    view.hidden = view.dataset.pageView !== page;
    if (!view.hidden) view.scrollTop = 0;
  }
  for (const link of links) {
    if (link.dataset.pageLink === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  garden.inert = page !== 'garden';
  garden.setAttribute('aria-hidden', String(page !== 'garden'));
  document.querySelector('.specimen-card').hidden = page !== 'garden';
  document.querySelector('.controls').hidden = page !== 'garden';
  window.dispatchEvent(new CustomEvent('garden:pagechange', { detail: { page } }));
  if (focus) {
    if (page === 'garden') garden.focus({ preventScroll: true });
    else {
      const headingId = document.getElementById(page).getAttribute('aria-labelledby');
      document.getElementById(headingId).focus({ preventScroll: true });
    }
  }
}

// Native hash links support direct URLs, reloads, browser history, and keyboard use.
initializeLocale();
window.addEventListener('site:localechange', syncTitle);
window.addEventListener('hashchange', () => showPage());
showPage({ focus: false });

// Keep the index compact, with a single project expanded at a time.
const projects = [...document.querySelectorAll('.project')];
for (const project of projects) {
  project.addEventListener('toggle', () => {
    if (!project.open) return;
    for (const other of projects) if (other !== project) other.open = false;
  });
}

setupProjectPreviews(document.getElementById('work'));
