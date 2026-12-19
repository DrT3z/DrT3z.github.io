const form = document.getElementById('project-maker-form');
const screenshotInput = form.elements.screenshot;
const preview = document.getElementById('screenshot-preview');
const previewImage = preview.querySelector('img');
const message = document.getElementById('form-message');

// ---- Password gate (client-side) ----
// Password is stored as a hash. To change it, run pmHash('newpassword') in the
// browser console and paste the result into PASSWORD_HASH below.
const PASSWORD_HASH = 'drzb9d7dke';
const UNLOCK_KEY = 'pm-unlocked';

function pmHash(s, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

const gate = document.getElementById('pm-gate');
const gateForm = document.getElementById('pm-gate-form');
const gateInput = document.getElementById('pm-gate-input');
const gateError = document.getElementById('pm-gate-error');
const isUnlocked = () => sessionStorage.getItem(UNLOCK_KEY) === '1';

gateForm.addEventListener('submit', event => {
  event.preventDefault();
  if (pmHash(gateInput.value) === PASSWORD_HASH) {
    sessionStorage.setItem(UNLOCK_KEY, '1');
    document.documentElement.classList.add('pm-unlocked');
    gateInput.value = '';
    gateError.textContent = '';
    form.elements.title.focus();
  } else {
    gateError.textContent = 'Incorrect password. Try again.';
    gateInput.select();
    gate.classList.remove('shake');
    void gate.offsetWidth;
    gate.classList.add('shake');
  }
});

document.getElementById('pm-lock').addEventListener('click', () => {
  sessionStorage.removeItem(UNLOCK_KEY);
  document.documentElement.classList.remove('pm-unlocked');
  gateInput.focus();
});

function readScreenshot(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('The screenshot could not be read.'));
    reader.readAsDataURL(file);
  });
}

screenshotInput.addEventListener('change', async () => {
  const file = screenshotInput.files[0];
  preview.hidden = true;
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    message.textContent = 'Please choose a screenshot smaller than 2 MB.';
    screenshotInput.value = '';
    return;
  }
  previewImage.src = await readScreenshot(file);
  preview.hidden = false;
  message.textContent = '';
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!isUnlocked()) return;
  const file = screenshotInput.files[0];
  if (!file) {
    message.textContent = 'Please add a preview screenshot.';
    return;
  }
  try {
    const projects = getCustomProjects();
    const data = new FormData(form);
    projects.unshift({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title: data.get('title').trim(),
      description: data.get('description').trim(),
      url: data.get('url').trim(),
      year: String(new Date().getFullYear()),
      category: 'PERSONAL PROJECT',
      color: 'blue',
      screenshot: await readScreenshot(file)
    });
    localStorage.setItem(CUSTOM_PROJECTS_KEY, JSON.stringify(projects));
    message.textContent = 'Project saved. Taking you to your portfolio…';
    window.setTimeout(() => { window.location.href = 'projects/'; }, 700);
  } catch {
    message.textContent = 'This screenshot is too large to save in this browser. Try a smaller file.';
  }
});
