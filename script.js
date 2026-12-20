document.addEventListener('alpine:init', () => {
  Alpine.data('themeSwitcher', () => ({
    dark: document.documentElement.dataset.theme === 'dark',
    init() { this.applyTheme(this.dark); },
    toggle() { this.dark = !this.dark; this.applyTheme(this.dark); },
    applyTheme(dark) {
      const theme = dark ? 'dark' : 'light';
      document.documentElement.dataset.theme = theme;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#080808' : '#ffffff');
      localStorage.setItem('theme', theme);
    },
  }));
});

const pageShortcuts = {
  '1': ['skills.html', 'Technical skills'],
  '2': ['projects.html', 'Projects'],
  '3': ['recognition.html', 'Recognition'],
  '4': ['approach.html', 'People & communication'],
  '5': ['hobbies.html', 'Hobbies'],
  '6': ['languages.html', 'Languages'],
  '7': ['guestbook.html', 'Guestbook'],
};
const paletteCommands = [
  ...Object.entries(pageShortcuts).map(([key, [href, label]]) => ({ label, hint: key, run: () => { location.href = href; } })),
  { label: 'Overview', hint: '0', run: () => { location.href = 'index.html'; } },
  { label: 'Copy email address', hint: 'COPY', run: () => copyText('sanjayraghav9896@gmail.com') },
  { label: 'Open résumé PDF', hint: 'PDF', run: () => { window.open('public/docs/raghav-bansal-resume.pdf', '_blank', 'noopener'); } },
];

function copyText(value) {
  const fallback = () => {
    const field = document.createElement('textarea');
    field.value = value; field.setAttribute('readonly', ''); field.style.position = 'fixed'; field.style.opacity = '0';
    document.body.appendChild(field); field.select();
    const copied = document.execCommand('copy'); field.remove();
    return copied;
  };
  const done = () => showToast('COPIED TO CLIPBOARD');
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(value).then(done).catch(() => { if (fallback()) done(); });
  else if (fallback()) done();
}

function showToast(message) {
  let toast = document.getElementById('siteToast');
  if (!toast) {
    toast = document.createElement('div'); toast.id = 'siteToast'; toast.className = 'site-toast';
    toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite'); document.body.appendChild(toast);
  }
  toast.textContent = message; toast.classList.add('site-toast--visible');
  clearTimeout(showToast.timeout); showToast.timeout = setTimeout(() => toast.classList.remove('site-toast--visible'), 1800);
}

function setupCommandPalette() {
  if (document.getElementById('commandPalette')) return;
  const overlay = document.createElement('div');
  overlay.id = 'commandPalette'; overlay.className = 'command-palette'; overlay.hidden = true;
  overlay.innerHTML = '<div class="command-panel" role="dialog" aria-modal="true" aria-labelledby="commandTitle"><div class="command-top"><span id="commandTitle">GO TO</span><kbd>ESC</kbd></div><label class="sr-only" for="commandSearch">Search portfolio commands</label><input id="commandSearch" class="command-search" type="search" placeholder="Type a page or action…" autocomplete="off"><div class="command-results" role="listbox"></div><div class="command-help"><span>↑ ↓ SELECT</span><span>ENTER OPEN</span><span>ESC CLOSE</span></div></div>';
  document.body.appendChild(overlay);
  const input = overlay.querySelector('input'); const results = overlay.querySelector('.command-results');
  let active = 0; let visible = paletteCommands;
  const render = () => {
    const query = input.value.trim().toLowerCase();
    visible = paletteCommands.filter(item => item.label.toLowerCase().includes(query));
    active = Math.min(active, Math.max(0, visible.length - 1));
    results.innerHTML = visible.map((item, index) => `<button type="button" class="command-option${index === active ? ' is-active' : ''}" role="option" aria-selected="${index === active}" data-command-index="${index}"><span>${item.label}</span><kbd>${item.hint}</kbd></button>`).join('') || '<p class="command-empty">No matching command.</p>';
    results.querySelectorAll('[data-command-index]').forEach(button => button.addEventListener('click', () => visible[Number(button.dataset.commandIndex)]?.run()));
  };
  const close = () => { overlay.hidden = true; document.body.classList.remove('command-open'); };
  const open = () => { overlay.hidden = false; document.body.classList.add('command-open'); input.value = ''; active = 0; render(); requestAnimationFrame(() => input.focus()); };
  input.addEventListener('input', () => { active = 0; render(); });
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') { close(); event.stopPropagation(); }
    else if (event.key === 'ArrowDown') { event.preventDefault(); active = Math.min(active + 1, visible.length - 1); render(); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); active = Math.max(active - 1, 0); render(); }
    else if (event.key === 'Enter') { event.preventDefault(); visible[active]?.run(); }
  });
  overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
  window.openCommandPalette = open;
}

function setupClock() {
  const targets = document.querySelectorAll('[data-ist-clock]');
  if (!targets.length) return;
  const formatter = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true });
  const update = () => targets.forEach(target => { target.textContent = `${formatter.format(new Date())} IST`; });
  update(); setInterval(update, 1000);
}

function setupReveal() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const selectors = '.resume-skill-groups article,.skill-path,.project-detail,.credential,.approach-grid article,.interest-list article,.language-list article,.contact-list>a,.home-bottom,.resume-strip,.guestbook-invite,.guestbook-board';
  const elements = [...document.querySelectorAll(selectors)];
  elements.forEach((element, index) => {
    element.classList.add('scroll-reveal');
    if (element.closest('.approach-grid')) element.style.setProperty('--reveal-delay', `${(index % 4) * 80}ms`);
    if (reduced) element.classList.add('is-revealed');
  });
  if (reduced || !('IntersectionObserver' in window)) { elements.forEach(element => element.classList.add('is-revealed')); return; }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-revealed'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  elements.forEach(element => observer.observe(element));
}

function setupCounters() {
  const counters = [...document.querySelectorAll('[data-count-to]')];
  if (!counters.length) return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const node = entry.target; const target = Number(node.dataset.countTo); const start = performance.now();
    const tick = now => {
      const progress = Math.min(1, (now - start) / 800); const eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = `${(target * eased).toFixed(2)}%`;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick); observer.unobserve(node);
  }), { threshold: 0.65 });
  counters.forEach(node => observer.observe(node));
}

function setupSkillHighlighting() {
  const tags = [...document.querySelectorAll('.skill-tag')];
  const paths = [...document.querySelectorAll('.skill-path[data-path-id]')];
  if (!tags.length) return;
  let pinned = null;
  const clear = () => {
    tags.forEach(tag => { tag.classList.remove('is-selected', 'is-connected', 'is-dimmed'); tag.setAttribute('aria-pressed', 'false'); });
    paths.forEach(path => path.classList.remove('is-connected', 'is-dimmed'));
  };
  const highlight = name => {
    const chosen = tags.find(tag => tag.dataset.skill === name);
    if (!chosen) return;
    const related = new Set(chosen.dataset.paths.split(','));
    paths.forEach(path => {
      const connected = related.has(path.dataset.pathId);
      path.classList.toggle('is-connected', connected);
      path.classList.toggle('is-dimmed', !connected);
    });
    tags.forEach(tag => {
      const connected = tag.dataset.paths.split(',').some(id => related.has(id));
      tag.classList.toggle('is-selected', tag === chosen);
      tag.classList.toggle('is-connected', connected && tag !== chosen);
      tag.classList.toggle('is-dimmed', !connected);
      tag.setAttribute('aria-pressed', String(tag === chosen));
    });
  };
  tags.forEach(tag => {
    const name = tag.dataset.skill;
    tag.addEventListener('pointerenter', () => { if (!pinned) highlight(name); });
    tag.addEventListener('pointerleave', () => { if (!pinned) clear(); });
    tag.addEventListener('focus', () => { if (!pinned) highlight(name); });
    tag.addEventListener('blur', () => { if (!pinned) clear(); });
    tag.addEventListener('click', () => {
      pinned = pinned === name ? null : name;
      if (pinned) highlight(pinned); else clear();
    });
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && pinned) { pinned = null; clear(); } });
  document.addEventListener('click', event => { if (pinned && !event.target.closest('.skill-tag')) { pinned = null; clear(); } });
}

function wrapArrows() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!/[↗→←]/.test(node.nodeValue || '')) return NodeFilter.FILTER_REJECT;
      if (node.parentElement?.closest('script,style,textarea,pre,code,.kinetic-arrow')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const fragment = document.createDocumentFragment();
    const parts = node.nodeValue.split(/([↗→←])/g);
    for (const part of parts) {
      if (!part) continue;
      if (/^[↗→←]$/.test(part)) { const span = document.createElement('span'); span.className = 'kinetic-arrow'; span.textContent = part; fragment.appendChild(span); }
      else fragment.appendChild(document.createTextNode(part));
    }
    node.parentNode.replaceChild(fragment, node);
  }
}

function relativePush(dateString) {
  const days = Math.max(0, Math.floor((Date.now() - new Date(dateString).getTime()) / 86400000));
  if (days === 0) return 'TODAY'; if (days === 1) return '1 DAY AGO'; return `${days} DAYS AGO`;
}

function setupRepoBadges() {
  document.querySelectorAll('[data-github-repo]').forEach(async card => {
    const repo = card.dataset.githubRepo;
    try {
      const response = await fetch(`https://api.github.com/repos/${repo}`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) throw new Error('GitHub API unavailable');
      const data = await response.json();
      card.querySelector('[data-repo-pushed]').textContent = `LAST PUSHED · ${relativePush(data.pushed_at)}`;
      card.querySelector('[data-repo-stars]').textContent = `★ ${new Intl.NumberFormat('en').format(data.stargazers_count)} STARS`;
      card.querySelector('.repo-pulse')?.classList.add('repo-pulse--ready');
    } catch {
      card.querySelector('[data-repo-pushed]').textContent = 'GITHUB STATUS UNAVAILABLE';
      card.querySelector('[data-repo-stars]').textContent = 'OPEN REPOSITORY ↗';
    }
  });
}

function setupKeybindings() {
  document.addEventListener('keydown', event => {
    const editable = event.target instanceof HTMLElement && (event.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName));
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); window.openCommandPalette?.(); return; }
    if (!editable && event.key === '/' && !event.altKey && !event.ctrlKey && !event.metaKey) { event.preventDefault(); window.openCommandPalette?.(); return; }
    if (editable || document.body.classList.contains('command-open')) return;
    if (Object.hasOwn(pageShortcuts, event.key) && !event.altKey && !event.ctrlKey && !event.metaKey) { event.preventDefault(); location.href = pageShortcuts[event.key][0]; return; }
    if (event.key.toLowerCase() === 't' && !event.altKey && !event.ctrlKey && !event.metaKey) { event.preventDefault(); document.querySelector('.theme-toggle')?.click(); return; }
    if (event.key.toLowerCase() === 'j' || event.key.toLowerCase() === 'k') {
      const sections = [...document.querySelectorAll('main > .page-heading,main > .home-hero,main > section,main > .page-next')];
      if (!sections.length) return;
      const current = sections.findIndex(section => section.getBoundingClientRect().bottom > 96);
      const next = event.key.toLowerCase() === 'j' ? Math.min(sections.length - 1, Math.max(0, current) + 1) : Math.max(0, (current < 0 ? sections.length : current) - 1);
      event.preventDefault(); sections[next].scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
  });
}

document.querySelectorAll('.copy-value').forEach(button => button.addEventListener('click', () => copyText(button.dataset.copy)));
setupCommandPalette();
setupClock();
setupReveal();
setupCounters();
setupRepoBadges();
setupKeybindings();
setupSkillHighlighting();
wrapArrows();
