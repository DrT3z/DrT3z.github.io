const APP_SCRIPT_URL = document.currentScript.src;
const EMAIL_ADDRESS = 'mshiqi29@gmail.com';
const PHONE_NUMBER = '+601112302683';
const CUSTOM_PROJECTS_KEY = 'tetsuma-portfolio-projects';

const SITE_CONFIG = {
  githubUser: 'DrT3z',
  repository: 'DrT3z.github.io',
  projectFile: 'projects.json'
};

const palette = { sage: 'sage', peach: 'peach', lilac: 'lilac', blue: 'blue' };

function startLocalClock() {
  const time = document.querySelector('.local-time__time');
  const zone = document.querySelector('.local-time__zone');
  const greeting = document.getElementById('local-greeting');
  if (!time || !zone || !('Intl' in window)) return;

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const zoneLabel = timeZone ? timeZone.replace(/_/g, ' ').split('/').pop() : 'Local time';
  const formatter = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
  });

  zone.textContent = zoneLabel;
  const updateClock = () => {
    const now = new Date();
    time.textContent = formatter.format(now);
    if (greeting) {
      const hour = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23' }).format(now));
      greeting.textContent = hour < 12 ? 'Good morning.' : hour < 18 ? 'Good afternoon.' : 'Good evening.';
    }
  };
  updateClock();
  window.setInterval(updateClock, 1000);
}

function projectCard(project, index) {
  const color = palette[project.color] || 'sage';
  const safeUrl = /^https?:\/\//i.test(project.url || '') ? project.url : '#';
  const safeImage = /^(data:image\/(png|jpeg|webp|gif);base64,|https?:\/\/)/i.test(project.screenshot || '') ? project.screenshot : '';
  const visualContent = safeImage
    ? `<img class="project-screenshot" src="${escapeHtml(safeImage)}" alt="Preview of ${escapeHtml(project.title)}">`
    : `<span class="visual-symbol">${escapeHtml(project.symbol || '✳')}</span>`;
  return `<article class="project-card">
    <a class="project-visual ${color}" href="${safeUrl}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(project.title)}">
      <span class="visual-index">0${index + 1} / PROJECT</span>${visualContent}<span class="visual-open">↗</span>
    </a>
    <div class="project-meta"><div><p class="eyebrow">${escapeHtml(project.category || 'PROJECT')} · ${escapeHtml(project.year || '')}</p><h3><a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(project.title)}</a></h3><p class="project-description">${escapeHtml(project.description || '')}</p></div><span class="card-arrow">↗</span></div>
  </article>`;
}

function revealProjects(container) {
  const cards = container.querySelectorAll('.project-card');
  if (!('IntersectionObserver' in window)) {
    cards.forEach(card => card.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  cards.forEach((card, index) => {
    card.style.transitionDelay = `${index * 90}ms`;
    observer.observe(card);
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function getCustomProjects() {
  try {
    const projects = JSON.parse(localStorage.getItem(CUSTOM_PROJECTS_KEY) || '[]');
    return Array.isArray(projects) ? projects : [];
  } catch {
    return [];
  }
}

async function loadProjects() {
  try {
    const response = await fetch(new URL('projects.json', APP_SCRIPT_URL));
    if (!response.ok) throw new Error('Project list unavailable');
    const projects = [...getCustomProjects(), ...await response.json()];
    const featured = document.getElementById('featured-grid');
    const all = document.getElementById('project-grid');
    if (featured) {
      featured.innerHTML = projects.slice(0, 2).map(projectCard).join('');
      revealProjects(featured);
    }
    if (all) {
      all.innerHTML = projects.length ? projects.map(projectCard).join('') : '<p class="empty">No projects yet. Add your first one in the project list.</p>';
      revealProjects(all);
    }
  } catch (error) {
    document.querySelectorAll('.project-grid').forEach(grid => { grid.innerHTML = '<p class="empty">Projects could not be loaded. Please try again later.</p>'; });
  }
}

const addButton = document.getElementById('add-project');
if (addButton) {
  addButton.href = `https://github.com/${encodeURIComponent(SITE_CONFIG.githubUser)}/${encodeURIComponent(SITE_CONFIG.repository)}/edit/main/${encodeURIComponent(SITE_CONFIG.projectFile)}`;
}

document.querySelectorAll('a[href^="mailto:"]:not(.contact-link)').forEach(link => {
  link.href = '#';
  link.setAttribute('aria-label', `Copy ${EMAIL_ADDRESS} to clipboard`);
  link.title = `Copy ${EMAIL_ADDRESS}`;
  link.addEventListener('click', async event => {
    event.preventDefault();
    const originalLabel = link.innerHTML;
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
    } catch {
      const input = document.createElement('textarea');
      input.value = EMAIL_ADDRESS;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
    link.textContent = 'Email copied!';
    window.setTimeout(() => { link.innerHTML = originalLabel; }, 1800);
  });
});

function openContactDialog() {
  const dialog = document.getElementById('contact-dialog');
  if (!dialog) return;
  dialog.hidden = false;
  document.body.classList.add('contact-dialog-open');
  dialog.querySelector('.contact-dialog__close').focus();
}

function closeContactDialog() {
  const dialog = document.getElementById('contact-dialog');
  if (!dialog) return;
  dialog.hidden = true;
  document.body.classList.remove('contact-dialog-open');
}

function setupContactDialog() {
  document.head.insertAdjacentHTML('beforeend', '<style>.contact-item__icon--brand svg{width:19px;height:19px;fill:currentColor}</style>');
  document.body.insertAdjacentHTML('beforeend', `
    <div class="contact-dialog" id="contact-dialog" role="dialog" aria-modal="true" aria-labelledby="contact-dialog-title" hidden>
      <div class="contact-dialog__backdrop" data-close-contact></div>
      <section class="contact-dialog__panel">
        <button class="contact-dialog__close" type="button" aria-label="Close contact panel" data-close-contact>×</button>
        <p class="eyebrow">GET IN TOUCH</p>
        <h2 id="contact-dialog-title">Contact me<span class="period">.</span></h2>
        <p class="contact-dialog__intro">Pick a channel that works best for you.</p>
        <div class="contact-list">
          <a class="contact-item" href="https://github.com/drt3z" target="_blank" rel="noopener noreferrer"><span class="contact-item__icon contact-item__icon--brand" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.71.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.2-3.37-1.2-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.05A9.33 9.33 0 0 1 12 6.85c.85 0 1.71.12 2.51.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.93.68 1.88 0 1.36-.01 2.46-.01 2.8 0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z"/></svg></span><span><b>GitHub</b><small>github.com/drt3z</small></span></a>
          <a class="contact-item" href="https://discord.com/users/769382099933200405" target="_blank" rel="noopener noreferrer"><span class="contact-item__icon contact-item__icon--brand" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M19.54 4.63A16.4 16.4 0 0 0 15.5 3.38a.06.06 0 0 0-.06.03c-.18.32-.38.74-.52 1.07a15.1 15.1 0 0 0-5.84 0 10.8 10.8 0 0 0-.53-1.07.06.06 0 0 0-.06-.03 16.3 16.3 0 0 0-4.04 1.25.05.05 0 0 0-.02.02C1.85 8.47 1.15 12.2 1.5 15.88a.1.1 0 0 0 .04.07 16.2 16.2 0 0 0 4.96 2.5.06.06 0 0 0 .07-.02c.38-.51.72-1.05 1.02-1.62a.06.06 0 0 0-.03-.08 10.7 10.7 0 0 1-1.55-.75.06.06 0 0 1-.01-.1c.1-.08.2-.16.3-.24a.06.06 0 0 1 .06-.01c3.25 1.5 6.77 1.5 9.98 0a.06.06 0 0 1 .06.01c.1.08.2.16.3.24a.06.06 0 0 1-.01.1c-.49.29-1.01.54-1.55.75a.06.06 0 0 0-.03.08c.3.57.64 1.11 1.02 1.62a.06.06 0 0 0 .07.02 16.1 16.1 0 0 0 4.96-2.5.07.07 0 0 0 .04-.07c.42-4.26-.7-7.96-2.94-11.23a.04.04 0 0 0-.03-.02ZM8.02 13.62c-.98 0-1.79-.9-1.79-2s.8-2 1.79-2 1.8.9 1.79 2c0 1.1-.8 2-1.79 2Zm6.6 0c-.98 0-1.79-.9-1.79-2s.8-2 1.79-2 1.8.9 1.79 2c0 1.1-.8 2-1.79 2Z"/></svg></span><span><b>Discord</b><small>Message me on Discord</small></span></a>
          <button class="contact-item contact-item--button" type="button" data-copy-email><span class="contact-item__icon" aria-hidden="true">@</span><span><b>Email</b><small>${EMAIL_ADDRESS}</small></span></button>
          <button class="contact-item contact-item--button" type="button" data-copy-phone><span class="contact-item__icon" aria-hidden="true">☎</span><span><b>Phone</b><small>${PHONE_NUMBER}</small></span></button>
        </div>
      </section>
    </div>`);

  document.querySelectorAll('.contact-link').forEach(link => {
    link.href = '#contact';
    link.textContent = 'Contact me';
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      event.preventDefault();
      openContactDialog();
    });
  });

  document.querySelectorAll('[data-close-contact]').forEach(control => {
    control.addEventListener('click', closeContactDialog);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeContactDialog();
  });
  document.querySelector('[data-copy-email]').addEventListener('click', async event => {
    const button = event.currentTarget;
    const label = button.querySelector('small');
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
    } catch {
      const input = document.createElement('textarea');
      input.value = EMAIL_ADDRESS;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
    label.textContent = 'Email copied!';
    window.setTimeout(() => { label.textContent = EMAIL_ADDRESS; }, 1800);
  });
  document.querySelector('[data-copy-phone]').addEventListener('click', async event => {
    const button = event.currentTarget;
    const label = button.querySelector('small');
    try {
      await navigator.clipboard.writeText(PHONE_NUMBER);
    } catch {
      const input = document.createElement('textarea');
      input.value = PHONE_NUMBER;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
    label.textContent = 'Phone copied!';
    window.setTimeout(() => { label.textContent = PHONE_NUMBER; }, 1800);
  });
}

setupContactDialog();
loadProjects();
startLocalClock();
