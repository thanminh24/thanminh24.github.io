/** Theme, language, header menus and current-section highlighting. */

const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const langToggle = document.getElementById('langToggle');
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('primaryNav');
const resumeDropdown = document.getElementById('resumeDropdown');

// Theme: auto follows the system, light and dark override it

const THEMES = ['auto', 'light', 'dark'];
const THEME_LABELS = {
    en: { name: 'Theme', auto: 'Auto', light: 'Light', dark: 'Dark' },
    vi: { name: 'Giao diện', auto: 'Tự động', light: 'Sáng', dark: 'Tối' }
};

function getTheme() {
    const saved = localStorage.getItem('theme');
    return THEMES.includes(saved) ? saved : 'auto';
}

function applyTheme() {
    const theme = getTheme();
    root.dataset.theme = theme;

    for (const [id, scheme] of [['themeColorLight', 'light'], ['themeColorDark', 'dark']]) {
        document.getElementById(id).media = theme === 'auto'
            ? `(prefers-color-scheme: ${scheme})`
            : (theme === scheme ? 'all' : 'not all');
    }

    const labels = THEME_LABELS[root.lang];
    themeToggle.textContent = labels[theme];
    themeToggle.setAttribute('aria-label', `${labels.name}: ${labels[theme]}`);
}

themeToggle.addEventListener('click', () => {
    localStorage.setItem('theme', THEMES[(THEMES.indexOf(getTheme()) + 1) % THEMES.length]);
    applyTheme();
});

// Language

function applyLanguage(lang) {
    root.lang = lang;
    document.querySelectorAll('[data-en][data-vi]').forEach(element => {
        element.textContent = element.getAttribute(`data-${lang}`);
    });
    langToggle.textContent = lang.toUpperCase();
    langToggle.setAttribute('aria-label', lang === 'en' ? 'Switch to Vietnamese' : 'Chuyển sang tiếng Anh');
    applyTheme();
}

langToggle.addEventListener('click', () => {
    const next = root.lang === 'en' ? 'vi' : 'en';
    localStorage.setItem('lang', next);
    applyLanguage(next);
});

applyLanguage(localStorage.getItem('lang') === 'vi' ? 'vi' : 'en');

// Header menus: close on link click, outside click or Escape

function setMenuOpen(open) {
    nav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.addEventListener('click', () => setMenuOpen(!nav.classList.contains('open')));

document.addEventListener('click', event => {
    const onLink = event.target.closest('a');
    if (onLink || !resumeDropdown.contains(event.target)) resumeDropdown.open = false;
    if (onLink || !event.target.closest('.site-header')) setMenuOpen(false);
});

document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (resumeDropdown.open) {
        resumeDropdown.open = false;
        resumeDropdown.querySelector('summary').focus();
    } else if (nav.classList.contains('open')) {
        setMenuOpen(false);
        menuToggle.focus();
    }
});

// Highlight the section being read

const navLinks = [...nav.querySelectorAll('.nav-link')];

function updateCurrentLink() {
    const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
    const current = atBottom
        ? navLinks.at(-1)
        : navLinks.findLast(link => document.querySelector(link.hash).getBoundingClientRect().top <= 200) || navLinks[0];

    navLinks.forEach(link => link.setAttribute('aria-current', link === current ? 'location' : 'false'));
}

window.addEventListener('scroll', updateCurrentLink, { passive: true });
window.addEventListener('resize', updateCurrentLink, { passive: true });
updateCurrentLink();
