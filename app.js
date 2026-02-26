'use strict';

// ===== State =====
let todos = [];
let filter = 'all';

// ===== Persistence =====
function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function loadTodos() {
  try {
    const stored = localStorage.getItem('todos');
    todos = stored ? JSON.parse(stored) : [];
  } catch {
    todos = [];
  }
}

// ===== CRUD =====
function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  todos.push({ id: Date.now(), text: trimmed, completed: false });
  saveTodos();
  render();
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    render();
  }
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveTodos();
  render();
}

function editTodo(id, newText) {
  const trimmed = newText.trim();
  if (!trimmed) {
    deleteTodo(id);
    return;
  }
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.text = trimmed;
    saveTodos();
    render();
  }
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  saveTodos();
  render();
}

function setFilter(newFilter) {
  filter = newFilter;
  render();
}

// ===== Filtering =====
function getFilteredTodos() {
  switch (filter) {
    case 'active':    return todos.filter(t => !t.completed);
    case 'completed': return todos.filter(t =>  t.completed);
    default:          return todos;
  }
}

// ===== Inline Editing =====
function startEdit(id, textEl) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'todo-edit-input';
  input.value = todo.text;
  input.maxLength = 200;

  textEl.replaceWith(input);
  input.focus();
  input.select();

  function commit() {
    editTodo(id, input.value);
  }

  input.addEventListener('blur', commit);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      input.removeEventListener('blur', commit);
      commit();
    } else if (e.key === 'Escape') {
      input.removeEventListener('blur', commit);
      render();
    }
  });
}

// ===== Render =====
function render() {
  const list = document.getElementById('todo-list');
  const emptyState = document.getElementById('empty-state');
  const footer = document.getElementById('todo-footer');
  const itemCount = document.getElementById('item-count');
  const clearBtn = document.getElementById('clear-completed');

  const filtered = getFilteredTodos();
  const activeCount = todos.filter(t => !t.completed).length;
  const hasCompleted = todos.some(t => t.completed);

  // Render list items
  list.innerHTML = '';
  filtered.forEach(todo => {
    const li = document.createElement('li');
    li.className = `todo-item${todo.completed ? ' completed' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.setAttribute('aria-label', `Mark "${todo.text}" as ${todo.completed ? 'active' : 'completed'}`);
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    const textSpan = document.createElement('span');
    textSpan.className = 'todo-text';
    textSpan.textContent = todo.text;
    textSpan.title = 'Double-click to edit';
    textSpan.addEventListener('dblclick', () => startEdit(todo.id, textSpan));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '×';
    deleteBtn.setAttribute('aria-label', `Delete "${todo.text}"`);
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    li.appendChild(checkbox);
    li.appendChild(textSpan);
    li.appendChild(deleteBtn);
    list.appendChild(li);
  });

  // Empty state
  const showEmpty = filtered.length === 0;
  emptyState.hidden = !showEmpty;

  // Footer visibility
  footer.hidden = todos.length === 0;

  // Item count
  itemCount.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;

  // Clear completed button
  clearBtn.hidden = !hasCompleted;

  // Active filter button
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
}

// ===== Event Listeners =====
document.getElementById('todo-form').addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('todo-input');
  addTodo(input.value);
  input.value = '';
});

document.querySelector('.filters').addEventListener('click', e => {
  if (e.target.classList.contains('filter-btn')) {
    setFilter(e.target.dataset.filter);
  }
});

document.getElementById('clear-completed').addEventListener('click', clearCompleted);

// ===== Init =====
loadTodos();
render();
