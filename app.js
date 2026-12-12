'use strict';

const API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=24';
const STORAGE_KEY = 'devtask.tasks.v1';
const params = new URLSearchParams(window.location.search);
const previewState = params.get('state');

const elements = {
  views: [...document.querySelectorAll('.view')],
  navLinks: [...document.querySelectorAll('[data-view]')],
  breadcrumb: document.getElementById('page-breadcrumb'),
  connection: document.getElementById('connection-label'),
  connectionDot: document.querySelector('.status-dot'),
  taskList: document.getElementById('task-list'),
  recentList: document.getElementById('recent-list'),
  search: document.getElementById('search-input'),
  statusFilter: document.getElementById('status-filter'),
  sortFilter: document.getElementById('sort-filter'),
  resultsCount: document.getElementById('results-count'),
  form: document.getElementById('task-form'),
  title: document.getElementById('task-title'),
  titleError: document.getElementById('title-error'),
  formStatus: document.getElementById('form-status'),
  toast: document.getElementById('toast')
};

let tasks = [];
let toastTimeout;

function readSavedTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.warn('Saved tasks could not be read; starting with an empty local list.', error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    showToast('Your browser storage is unavailable. Changes may not persist.');
    console.error('Unable to save tasks to localStorage.', error);
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add('is-visible');
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => elements.toast.classList.remove('is-visible'), 2800);
}

function setConnection(state) {
  const labels = {online:'API connected', offline:'Offline / API error', connecting:'Connecting'};
  elements.connection.textContent = labels[state];
  elements.connectionDot.className = `status-dot ${state === 'online' ? 'online' : state === 'offline' ? 'offline' : ''}`;
}

function showView(viewName) {
  const valid = ['dashboard', 'tasks', 'add-task'].includes(viewName) ? viewName : 'dashboard';
  elements.views.forEach(view => {
    const active = view.id === `${valid}-view`;
    view.classList.toggle('is-visible', active);
    view.hidden = !active;
  });
  elements.navLinks.forEach(link => {
    const active = link.dataset.view === valid;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  elements.breadcrumb.textContent = valid === 'add-task' ? 'Add a task' : valid === 'tasks' ? 'All tasks' : 'Dashboard';
  if (valid === 'add-task') window.setTimeout(() => elements.title.focus(), 0);
  if (valid === 'tasks') renderTasks();
}

function routeFromHash() {
  const route = window.location.hash.replace('#', '') || 'dashboard';
  showView(route);
}

function formatDate(dateString) {
  if (!dateString) return 'No due date';
  const date = new Date(`${dateString}T00:00:00`);
  return Number.isNaN(date.getTime()) ? 'No due date' : `Due ${new Intl.DateTimeFormat(undefined, {month:'short', day:'numeric'}).format(date)}`;
}

function taskMarkup(task) {
  const completed = Boolean(task.completed);
  const description = task.description || formatDate(task.dueDate);
  return `<article class="task-row ${completed ? 'is-complete' : ''}">
    <button class="task-check" type="button" data-action="toggle" data-id="${escapeHTML(task.id)}" aria-label="${completed ? 'Mark as to do' : 'Mark as completed'}: ${escapeHTML(task.title)}" aria-pressed="${completed}">${completed ? '✓' : ''}</button>
    <div class="task-copy"><strong>${escapeHTML(task.title)}</strong><p>${escapeHTML(description)}</p></div>
    <div class="task-meta"><span class="priority ${escapeHTML(task.priority || 'normal')}">${escapeHTML(task.priority || 'normal')}</span><span class="task-status">${completed ? 'Completed' : 'To do'}</span><span class="task-actions"><button class="icon-button" type="button" data-action="delete" data-id="${escapeHTML(task.id)}" aria-label="Delete ${escapeHTML(task.title)}">×</button></span></div>
  </article>`;
}

function renderStats() {
  const completed = tasks.filter(task => task.completed).length;
  const total = tasks.length;
  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-completed').textContent = completed;
  document.getElementById('stat-pending').textContent = total - completed;
  document.getElementById('stat-rate').textContent = `${total ? Math.round(completed / total * 100) : 0}%`;
  document.getElementById('nav-task-count').textContent = total;
}

function renderRecent() {
  const recent = [...tasks].slice(0, 5);
  elements.recentList.setAttribute('aria-busy', 'false');
  elements.recentList.innerHTML = recent.length
    ? recent.map(taskMarkup).join('')
    : `<div class="empty-state"><div class="state-illustration" aria-hidden="true">✦</div><h3>No tasks yet</h3><p>Create your first task to get started.</p><a class="button button-primary" href="#add-task">Create a task</a></div>`;
}

function renderTasks() {
  if (previewState === 'loading') return renderLoading(elements.taskList);
  const query = elements.search.value.trim().toLowerCase();
  const status = elements.statusFilter.value;
  const sort = elements.sortFilter.value;
  let visible = tasks.filter(task => {
    const matchesQuery = task.title.toLowerCase().includes(query) || (task.description || '').toLowerCase().includes(query);
    const matchesStatus = status === 'all' || (status === 'completed' ? task.completed : !task.completed);
    return matchesQuery && matchesStatus;
  });
  visible.sort((a,b) => sort === 'az' ? a.title.localeCompare(b.title) : sort === 'oldest' ? (a.createdAt || 0) - (b.createdAt || 0) : (b.createdAt || 0) - (a.createdAt || 0));
  elements.resultsCount.textContent = `${visible.length} ${visible.length === 1 ? 'task' : 'tasks'} found`;
  elements.taskList.setAttribute('aria-busy', 'false');
  if (!visible.length) {
    elements.taskList.innerHTML = `<div class="empty-state"><div class="state-illustration" aria-hidden="true">⌕</div><h3>${tasks.length ? 'No matching tasks' : 'Your list is clear'}</h3><p>${tasks.length ? 'Try another search or clear your filters.' : 'There are no tasks here yet. Add one when you are ready.'}</p><button class="button button-primary" type="button" data-action="empty-add">${tasks.length ? 'Clear filters' : 'Create a task'}</button></div>`;
    return;
  }
  elements.taskList.innerHTML = visible.map(taskMarkup).join('');
}

function renderLoading(target) {
  target.setAttribute('aria-busy', 'true');
  target.innerHTML = Array.from({length:5}, () => '<div class="skeleton-row" aria-hidden="true"><span></span><span></span><i></i></div>').join('');
}

function renderError(target, message = 'We could not reach the task service. Check your connection and try again.') {
  target.setAttribute('aria-busy', 'false');
  target.innerHTML = `<div class="error-state"><div class="state-illustration" aria-hidden="true">!</div><h3>Something went wrong</h3><p>${escapeHTML(message)}</p><button class="button button-primary" type="button" data-action="retry">Try again</button></div>`;
}

async function fetchTasks() {
  renderLoading(elements.taskList);
  renderLoading(elements.recentList);
  setConnection('connecting');
  try {
    const response = await fetch(API_URL, {headers:{Accept:'application/json'}});
    if (!response.ok) throw new Error(`The task service returned HTTP ${response.status}.`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('The task service returned an unexpected response.');
    const remoteTasks = data.map(item => ({
      id: `api-${item.id}`,
      title: item.title,
      description: 'Synced from JSONPlaceholder',
      completed: Boolean(item.completed),
      priority: 'normal',
      createdAt: item.id,
      source: 'api'
    }));
    const localTasks = readSavedTasks();
    tasks = [...localTasks, ...remoteTasks.filter(remote => !localTasks.some(local => local.id === remote.id))];
    saveTasks();
    setConnection('online');
    renderAll();
  } catch (error) {
    console.error('Task API request failed:', error);
    setConnection('offline');
    const saved = readSavedTasks();
    tasks = saved;
    if (saved.length) {
      renderAll();
      showToast('Showing saved tasks. The API could not be reached.');
    } else {
      renderError(elements.taskList);
      renderError(elements.recentList);
      renderStats();
    }
  }
}

function renderAll() {
  renderStats();
  renderRecent();
  renderTasks();
}

function addTask(formData) {
  const title = String(formData.get('title') || '').trim();
  if (!title) {
    elements.titleError.textContent = 'Please enter a task title.';
    elements.title.setAttribute('aria-invalid', 'true');
    elements.title.focus();
    return;
  }
  elements.titleError.textContent = '';
  elements.title.removeAttribute('aria-invalid');
  tasks.unshift({
    id: `local-${Date.now()}-${Math.random().toString(16).slice(2,7)}`,
    title,
    description: String(formData.get('description') || '').trim(),
    priority: String(formData.get('priority') || 'normal'),
    dueDate: String(formData.get('dueDate') || ''),
    completed: false,
    createdAt: Date.now(),
    source: 'local'
  });
  saveTasks();
  renderAll();
  elements.form.reset();
  elements.formStatus.textContent = 'Task created and saved in this browser.';
  showToast('Your task has been created.');
  window.location.hash = 'tasks';
}

function handleListAction(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'retry') { fetchTasks(); return; }
  if (action === 'empty-add') {
    if (tasks.length) { elements.search.value = ''; elements.statusFilter.value = 'all'; elements.sortFilter.value = 'newest'; renderTasks(); }
    else window.location.hash = 'add-task';
    return;
  }
  const task = tasks.find(item => String(item.id) === button.dataset.id);
  if (!task) return;
  if (action === 'toggle') task.completed = !task.completed;
  if (action === 'delete') tasks = tasks.filter(item => String(item.id) !== button.dataset.id);
  saveTasks();
  renderAll();
  showToast(action === 'toggle' ? (task.completed ? 'Task marked complete.' : 'Task moved back to to do.') : 'Task deleted.');
}

function initialisePreview() {
  if (!['loading','empty','error','success'].includes(previewState)) return false;
  if (previewState === 'loading') {
    setConnection('connecting');
    renderLoading(elements.taskList);
    renderLoading(elements.recentList);
    return true;
  }
  if (previewState === 'error') {
    setConnection('offline');
    renderError(elements.taskList, 'This is the intentional error preview. Use Try again to retry the live API.');
    renderError(elements.recentList, 'This is the intentional error preview.');
    return true;
  }
  if (previewState === 'empty') {
    tasks = [];
    setConnection('online');
    renderAll();
    return true;
  }
  tasks = [
    {id:'preview-1',title:'Review the project requirements',description:'Check the acceptance criteria',priority:'high',completed:true,createdAt:3},
    {id:'preview-2',title:'Build the responsive task list',description:'Verify mobile and desktop layouts',priority:'normal',completed:false,createdAt:2},
    {id:'preview-3',title:'Test keyboard navigation',description:'Complete the primary flow without a mouse',priority:'low',completed:false,createdAt:1}
  ];
  setConnection('online');
  renderAll();
  return true;
}

elements.taskList.addEventListener('click', handleListAction);
elements.recentList.addEventListener('click', handleListAction);
elements.search.addEventListener('input', renderTasks);
elements.statusFilter.addEventListener('change', renderTasks);
elements.sortFilter.addEventListener('change', renderTasks);
document.getElementById('clear-filters').addEventListener('click', () => {
  elements.search.value = '';
  elements.statusFilter.value = 'all';
  elements.sortFilter.value = 'newest';
  renderTasks();
  elements.search.focus();
});
elements.form.addEventListener('submit', event => {
  event.preventDefault();
  addTask(new FormData(elements.form));
});
elements.title.addEventListener('input', () => {
  if (elements.title.value.trim()) {
    elements.titleError.textContent = '';
    elements.title.removeAttribute('aria-invalid');
  }
});
window.addEventListener('hashchange', routeFromHash);
document.getElementById('year-label').textContent = new Date().getFullYear();
document.getElementById('today-label').textContent = new Intl.DateTimeFormat(undefined, {weekday:'long',month:'long',day:'numeric'}).format(new Date()).toUpperCase();
routeFromHash();
if (!initialisePreview()) fetchTasks();
