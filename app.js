(() => {
  'use strict';

  const STORAGE_KEY = 'simple-todo.tasks';

  const form = document.getElementById('add-form');
  const input = document.getElementById('new-task');
  const list = document.getElementById('task-list');
  const empty = document.getElementById('empty');
  const summary = document.getElementById('summary');
  const clearDoneBtn = document.getElementById('clear-done');
  const filterButtons = document.querySelectorAll('.filter');

  let tasks = load();
  let filter = 'all';

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // プライベートブラウズ等で保存できない場合は無視
    }
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function render() {
    const visible = tasks.filter((t) =>
      filter === 'all' ? true : filter === 'done' ? t.done : !t.done
    );

    list.replaceChildren(...visible.map(createItem));

    const remaining = tasks.filter((t) => !t.done).length;
    summary.textContent = tasks.length
      ? `残り ${remaining} 件 / 全 ${tasks.length} 件`
      : '';
    empty.hidden = visible.length > 0;
    clearDoneBtn.hidden = !tasks.some((t) => t.done);
  }

  function createItem(task) {
    const li = document.createElement('li');
    li.className = 'task' + (task.done ? ' is-done' : '');
    li.dataset.id = task.id;

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.className = 'task-check';
    check.checked = task.done;
    check.id = 'task-' + task.id;
    check.setAttribute('aria-label', '完了にする');

    const label = document.createElement('label');
    label.className = 'task-text';
    label.htmlFor = check.id;
    label.textContent = task.text;

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn task-delete';
    del.textContent = '×';
    del.setAttribute('aria-label', `「${task.text}」を削除`);

    li.append(check, label, del);
    return li;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    tasks.push({ id: newId(), text, done: false });
    save();
    input.value = '';
    if (filter === 'done') setFilter('all');
    else render();
  });

  list.addEventListener('change', (e) => {
    if (!e.target.classList.contains('task-check')) return;
    const id = e.target.closest('.task').dataset.id;
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    task.done = e.target.checked;
    save();
    render();
  });

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.task-delete');
    if (!btn) return;
    const id = btn.closest('.task').dataset.id;
    tasks = tasks.filter((t) => t.id !== id);
    save();
    render();
  });

  clearDoneBtn.addEventListener('click', () => {
    const count = tasks.filter((t) => t.done).length;
    if (!count || !confirm(`完了したタスク ${count} 件を削除しますか？`)) return;
    tasks = tasks.filter((t) => !t.done);
    save();
    render();
  });

  function setFilter(value) {
    filter = value;
    filterButtons.forEach((b) => {
      const active = b.dataset.filter === value;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    render();
  }

  filterButtons.forEach((b) =>
    b.addEventListener('click', () => setFilter(b.dataset.filter))
  );

  // 別タブでの変更を反映
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      tasks = load();
      render();
    }
  });

  setFilter('all');
})();
