const APP_SCRIPT_URL = document.currentScript.src;
const EMAIL_ADDRESS = 'mshiqi29@gmail.com';

const SITE_CONFIG = {
  // Replace these with your GitHub account and repository name.
  githubUser: 'yourusername',
  repository: 'yourusername.github.io',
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
  return `<article class="project-card">
    <a class="project-visual ${color}" href="${safeUrl}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(project.title)}">
      <span class="visual-index">0${index + 1} / PROJECT</span><span class="visual-symbol">${escapeHtml(project.symbol || '✳')}</span><span class="visual-open">↗</span>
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

async function loadProjects() {
  try {
    const response = await fetch(new URL('projects.json', APP_SCRIPT_URL));
    if (!response.ok) throw new Error('Project list unavailable');
    const projects = await response.json();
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

document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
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

loadProjects();
startLocalClock();
