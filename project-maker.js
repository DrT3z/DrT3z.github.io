const form = document.getElementById('project-maker-form');
const screenshotInput = form.elements.screenshot;
const preview = document.getElementById('screenshot-preview');
const previewImage = preview.querySelector('img');
const message = document.getElementById('form-message');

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
