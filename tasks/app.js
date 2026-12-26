// Simple task list. No libraries, no build step: edit this file and reload the page.
{
  const STORE = 'simple-task-list';
  const $ = id => document.getElementById(id);

  // ---------- Dates (kept as "2026-12-31", in local time) ----------
  const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const day = (offset = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return iso(d);
  };
  const nice = date => {
    if (date === day(-1)) return 'Yesterday';
    if (date === day()) return 'Today';
    if (date === day(1)) return 'Tomorrow';
    const [y, m, d] = date.split('-').map(Number);
    const options = { weekday: 'short', day: 'numeric', month: 'short' };
    if (y !== new Date().getFullYear()) options.year = 'numeric';
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', options);
  };

  // ---------- Saving and loading ----------
  let lastId = Date.now();
  const make = (title, due = '', important = false, done = false) => ({ id: String(++lastId), title, due, important, done });

  const examples = () => [
    make('Send the invoice to the printer', day(-1)),
    make('Book a table for Friday', day(), true),
    make('Answer the landlord’s email', day()),
    make('Buy a birthday present for Ana', day(3)),
    make('Renew the car insurance', day(12), true),
    make('Clear out the photos on the phone'),
    make('Pick up the parcel', day(-1), false, true),
    make('Water the plants', day(), false, true)
  ];

  const load = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE));
      if (Array.isArray(saved)) return saved;
    } catch { /* storage is blocked or damaged: start with the examples */ }
    return examples();
  };
  const save = () => {
    try { localStorage.setItem(STORE, JSON.stringify(tasks)); } catch { /* works without saving */ }
  };

  let tasks = load();
  let show = 'open';      // open, done or all
  let editing = null;     // id of the task being edited
  let before = null;      // copy of the list for Undo
  let timer;

  // ---------- Drawing the page ----------
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  // ---------- Date field with a small calendar ----------
  // The chosen date is in button.value ("2026-12-31" or empty).
  const dateField = (id, label, value = '') => {
    const field = el('div', { className: 'date' });
    const button = el('button', { id, type: 'button' });
    const panel = el('div', { className: 'calendar', hidden: true });
    let year, month;

    const set = date => {
      button.value = date;
      button.textContent = date ? nice(date) : 'Choose a date';
      button.setAttribute('aria-label', `${label}: ${button.textContent}`);
    };
    const close = () => { panel.hidden = true; button.setAttribute('aria-expanded', 'false'); };
    const pick = date => { set(date); close(); button.focus(); };
    const small = (text, name, onclick) => {
      const b = el('button', { type: 'button', textContent: text, onclick });
      if (name) b.setAttribute('aria-label', name);
      return b;
    };
    const paint = focus => {
      const first = new Date(year, month, 1);
      year = first.getFullYear();
      month = first.getMonth();
      const title = first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      const move = by => () => { month += by; paint(); panel.querySelectorAll('.month button')[by < 0 ? 0 : 1].focus(); };
      const days = el('div', { className: 'days' }, ...['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => el('span', { textContent: d })));
      const count = new Date(year, month + 1, 0).getDate();
      for (let n = 1; n <= count; n++) {
        const date = iso(new Date(year, month, n));
        const b = small(n, `${n} ${title}`, () => pick(date));
        b.dataset.date = date;
        b.className = `${date === day() ? 'now ' : ''}${date === button.value ? 'picked' : ''}`;
        if (n === 1) b.style.gridColumnStart = (first.getDay() + 6) % 7 + 1;
        days.append(b);
      }
      panel.replaceChildren(
        el('div', { className: 'month' }, small('‹', 'Previous month', move(-1)), el('span', { textContent: title }), small('›', 'Next month', move(1))),
        days,
        el('div', { className: 'foot' }, small('Today', '', () => pick(day())), small('No date', '', () => pick('')))
      );
      if (focus) panel.querySelector(`[data-date="${focus}"]`).focus();
    };

    button.onclick = () => {
      if (!panel.hidden) return close();
      const start = button.value || day();
      [year, month] = start.split('-').map(Number);
      month--;
      panel.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      paint(start);
    };
    field.addEventListener('keydown', event => {
      if (panel.hidden) return;
      if (event.key === 'Escape') { event.stopPropagation(); close(); button.focus(); }
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
      const from = event.target.dataset.date;
      if (!step || !from) return;
      event.preventDefault();
      const [y, m, d] = from.split('-').map(Number);
      const to = new Date(y, m - 1, d + step);
      year = to.getFullYear();
      month = to.getMonth();
      paint(iso(to));
    });
    document.addEventListener('click', event => { if (!event.composedPath().includes(field)) close(); });

    set(value);
    close();
    field.append(button, panel);
    return Object.assign(field, { set });
  };

  const groupOf = task => {
    if (task.done) return 'Finished';
    if (!task.due) return 'No date';
    if (task.due < day()) return 'Overdue';
    if (task.due === day()) return 'Today';
    return task.due <= day(7) ? 'Next 7 days' : 'Later';
  };

  const viewRow = task => {
    const tick = el('button', { className: 'tick', type: 'button' });
    tick.dataset.do = 'toggle';
    tick.setAttribute('role', 'checkbox');
    tick.setAttribute('aria-checked', task.done);
    tick.setAttribute('aria-label', task.title);
    tick.innerHTML = '<i><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M3 9.5l4 4 8-9"/></svg></i>';

    const text = el('div', { className: 'text' }, el('b', { textContent: task.title }));
    if (task.important) text.append(el('span', { className: 'hide', textContent: ' (important)' }));
    if (task.due) {
      const late = !task.done && task.due < day();
      text.append(el('small', { className: late ? 'late' : '', textContent: nice(task.due) }));
    }

    const button = (action, label) => {
      const b = el('button', { className: 'plain', type: 'button', textContent: label });
      b.dataset.do = action;
      b.setAttribute('aria-label', `${label}: ${task.title}`);
      return b;
    };
    return [tick, text, button('edit', 'Edit'), button('delete', 'Delete')];
  };

  const editRow = task => {
    const form = el('form', { className: 'edit' });
    const title = el('input', { id: 'editTitle', value: task.title, maxLength: 140, required: true });
    title.setAttribute('aria-label', 'Task');
    const star = el('input', { id: 'editStar', type: 'checkbox', checked: task.important });
    const cancel = el('button', { className: 'plain', type: 'button', textContent: 'Cancel' });
    cancel.dataset.do = 'cancel';
    form.append(title, dateField('editDue', 'Due date', task.due), el('label', { className: 'check' }, star, 'Important'),
      el('div', {}, el('button', { className: 'main', textContent: 'Save' }), cancel));
    return [form];
  };

  const draw = () => {
    const done = tasks.filter(t => t.done).length;
    const open = tasks.length - done;
    $('summary').textContent = !tasks.length ? 'Nothing here yet.'
      : !open ? 'Everything is done.'
      : `${open} to do, ${done} finished`;
    $('progress').style.width = tasks.length ? `${done / tasks.length * 100}%` : '0';
    $('clear').hidden = !done || show === 'open';
    document.querySelectorAll('[data-show]').forEach(b => b.setAttribute('aria-pressed', b.dataset.show === show));

    const words = $('search').value.trim().toLowerCase();
    const visible = tasks
      .filter(t => show === 'all' || t.done === (show === 'done'))
      .filter(t => t.title.toLowerCase().includes(words))
      .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || b.important - a.important);

    $('groups').replaceChildren();
    for (const name of ['Overdue', 'Today', 'Next 7 days', 'Later', 'No date', 'Finished']) {
      const rows = visible.filter(t => groupOf(t) === name);
      if (!rows.length) continue;
      const list = el('ul');
      for (const task of rows) {
        const row = el('li', { className: `${task.done ? 'done ' : ''}${task.important ? 'important' : ''}` },
          ...(task.id === editing ? editRow(task) : viewRow(task)));
        row.dataset.id = task.id;
        list.append(row);
      }
      $('groups').append(el('h2', { className: name === 'Overdue' ? 'late' : '', textContent: name }), list);
    }
    if (!visible.length) {
      const text = words ? 'No tasks match your search.'
        : show === 'done' ? 'No finished tasks yet.'
        : 'Nothing to do. Add a task to get started.';
      $('groups').append(el('p', { className: 'empty', textContent: text }));
    }
  };

  const dueField = dateField('due', 'Due date');
  $('dueField').append(dueField);

  // ---------- Changing the list ----------
  // Every change goes through here, so it is always saved and drawn.
  const change = (next, message) => {
    before = message ? tasks : null;
    tasks = next;
    save();
    draw();
    clearTimeout(timer);
    $('undo').hidden = !message;
    if (message) {
      $('undoText').textContent = message;
      timer = setTimeout(() => { $('undo').hidden = true; }, 7000);
    }
  };
  const update = (id, values) => tasks.map(t => t.id === id ? { ...t, ...values } : t);
  const focusRow = (id, action) => document.querySelector(`[data-id="${id}"] [data-do="${action}"]`)?.focus();

  $('add').addEventListener('submit', event => {
    event.preventDefault();
    const title = $('title').value.trim();
    $('error').textContent = title ? '' : 'Write the task first.';
    $('title').focus();
    if (!title) return;
    if (show === 'done') show = 'open';
    $('search').value = '';
    change([...tasks, make(title, $('due').value, $('star').checked)]);
    $('add').reset();
    dueField.set('');
  });

  $('groups').addEventListener('click', event => {
    const action = event.target.closest('[data-do]')?.dataset.do;
    if (!action) return;
    const id = event.target.closest('li').dataset.id;
    const task = tasks.find(t => t.id === id);
    if (action === 'toggle') {
      change(update(id, { done: !task.done }), task.done ? 'Task moved back to To do' : 'Task finished');
      focusRow(id, 'toggle');
    }
    if (action === 'delete') change(tasks.filter(t => t.id !== id), 'Task deleted');
    if (action === 'edit') { editing = id; draw(); $('editTitle').focus(); }
    if (action === 'cancel') { editing = null; draw(); focusRow(id, 'edit'); }
  });

  $('groups').addEventListener('submit', event => {
    event.preventDefault();
    const title = $('editTitle').value.trim();
    if (!title) return $('editTitle').focus();
    const id = editing;
    const values = { title, due: $('editDue').value, important: $('editStar').checked };
    editing = null;
    change(update(id, values));
    focusRow(id, 'edit');
  });

  $('groups').addEventListener('keydown', event => {
    if (event.key === 'Escape' && editing) { const id = editing; editing = null; draw(); focusRow(id, 'edit'); }
  });

  document.querySelector('.tabs').addEventListener('click', event => {
    if (!event.target.dataset.show) return;
    show = event.target.dataset.show;
    editing = null;
    draw();
  });
  $('search').addEventListener('input', () => { editing = null; draw(); });
  $('clear').addEventListener('click', () => change(tasks.filter(t => !t.done), 'Finished tasks deleted'));
  $('undoButton').addEventListener('click', () => { if (before) change(before); });

  draw();
}
