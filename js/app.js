/* ==========================================================
   Pauta – lógica da aplicação
   - Estado em memória (array de tarefas) + persistência no localStorage
   - Renderização com DOM seguro (textContent, sem innerHTML)
   - Arrastar e soltar nativo + botões para teclado
   ========================================================== */
(() => {
  'use strict';

  // ---------- Constantes ----------
  const STORAGE_KEY = 'pauta:tasks:v1';
  const THEME_KEY = 'pauta:theme';
  const STATUSES = ['todo', 'doing', 'done'];
  const PRIORITY_LABEL = { high: 'Alta', medium: 'Média', low: 'Baixa' };
  const EMPTY_TEXT = {
    todo: 'Nada pendente. Adicione uma tarefa acima.',
    doing: 'Arraste uma tarefa para cá quando começar.',
    done: 'As tarefas concluídas aparecem aqui.',
  };

  // ---------- Atalhos de DOM ----------
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const board = $('#board');
  const form = $('#task-form');
  const titleInput = $('#title');
  const searchInput = $('#search');
  const priorityFilter = $('#filter-priority');
  const themeButton = $('#theme-toggle');
  const clearDoneButton = $('#clear-done');
  const template = $('#task-template');
  const toast = $('#toast');
  const toastMessage = $('#toast-msg');
  const toastUndo = $('#toast-undo');

  // ---------- Estado ----------
  let tasks = loadTasks();
  let filters = { query: '', priority: 'all' };
  let editingId = null;
  let draggingId = null;
  let toastTimer = null;

  // ---------- Persistência ----------
  function isValidTask(task) {
    return (
      task &&
      typeof task.id === 'string' &&
      typeof task.title === 'string' &&
      STATUSES.includes(task.status) &&
      task.priority in PRIORITY_LABEL
    );
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (Array.isArray(data)) {
          return data.filter(isValidTask).map((t) => ({
            ...t,
            due: typeof t.due === 'string' && t.due ? t.due : null,
          }));
        }
      }
    } catch (error) {
      console.warn('Não foi possível ler as tarefas salvas.', error);
    }
    return seedTasks();
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.warn('Não foi possível salvar as tarefas.', error);
    }
  }

  function seedTasks() {
    return [
      { id: 'seed-1', title: 'Lavar a Roupa', priority: 'medium', due: null, status: 'todo' },
      { id: 'seed-2', title: 'Comprar Mistura', priority: 'high', due: null, status: 'doing' },
      { id: 'seed-3', title: 'Arrumar a Cama', priority: 'low', due: null, status: 'done' },
    ];
  }

  // ---------- Utilidades ----------
  function createId() {
    return window.crypto && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function todayISO() {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
  }

  function formatDate(iso) {
    return new Date(`${iso}T00:00:00`).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
    });
  }

  function matchesFilters(task) {
    const byPriority = filters.priority === 'all' || task.priority === filters.priority;
    const byText = task.title.toLowerCase().includes(filters.query);
    return byPriority && byText;
  }

  // ---------- Renderização ----------
  function createCard(task) {
    const card = template.content.firstElementChild.cloneNode(true);
    const isEditing = task.id === editingId;

    card.dataset.id = task.id;
    card.draggable = !isEditing;
    card.classList.toggle('is-done', task.status === 'done');

    const title = $('.task-title', card);
    const editInput = $('.task-edit', card);
    title.textContent = task.title;
    if (isEditing) {
      title.hidden = true;
      editInput.hidden = false;
      editInput.value = task.title;
    }

    const tag = $('.tag', card);
    tag.textContent = PRIORITY_LABEL[task.priority];
    tag.dataset.priority = task.priority;

    const due = $('.due', card);
    if (task.due) {
      const isLate = task.status !== 'done' && task.due < todayISO();
      due.textContent = `Prazo: ${formatDate(task.due)}${isLate ? ' (atrasada)' : ''}`;
      due.classList.toggle('is-late', isLate);
    } else {
      due.remove();
    }

    const position = STATUSES.indexOf(task.status);
    $('[data-action="prev"]', card).disabled = position === 0;
    $('[data-action="next"]', card).disabled = position === STATUSES.length - 1;

    return card;
  }

  function renderOverview() {
    const total = tasks.length;
    const counts = Object.fromEntries(
      STATUSES.map((s) => [s, tasks.filter((t) => t.status === s).length])
    );

    STATUSES.forEach((status) => {
      const percent = total ? (counts[status] / total) * 100 : 0;
      $(`.seg-${status}`).style.width = `${percent}%`;
    });

    const summary = total
      ? `${counts.done} de ${total} ${total === 1 ? 'tarefa concluída' : 'tarefas concluídas'}`
      : 'Nenhuma tarefa ainda. Adicione a primeira acima.';
    $('#overview-text').textContent = summary;
    $('#meter').setAttribute(
      'aria-label',
      total
        ? `${counts.todo} a fazer, ${counts.doing} em andamento, ${counts.done} concluídas`
        : 'Nenhuma tarefa ainda'
    );
  }

  function render() {
    STATUSES.forEach((status) => {
      const list = $(`[data-list="${status}"]`);
      const all = tasks.filter((t) => t.status === status);
      const visible = all.filter(matchesFilters);

      list.replaceChildren(...visible.map(createCard));
      $(`[data-count="${status}"]`).textContent = visible.length;

      const empty = $(`[data-empty="${status}"]`);
      empty.hidden = visible.length > 0;
      empty.textContent =
        all.length > 0 && visible.length === 0
          ? 'Nenhuma tarefa corresponde ao filtro.'
          : EMPTY_TEXT[status];
    });

    renderOverview();
    clearDoneButton.disabled = !tasks.some((t) => t.status === 'done');

    if (editingId) {
      const input = $(`.task[data-id="${editingId}"] .task-edit`);
      if (input) {
        input.focus();
        input.select();
      } else {
        editingId = null;
      }
    }
  }

  function focusAction(id, action) {
    const button = $(`.task[data-id="${id}"] [data-action="${action}"]`);
    if (button) button.focus();
  }

  // ---------- Ações sobre as tarefas ----------
  function addTask({ title, priority, due }) {
    tasks.push({ id: createId(), title, priority, due: due || null, status: 'todo' });
    saveTasks();
    render();
  }

  function moveTask(id, status, beforeId = null) {
    const from = tasks.findIndex((t) => t.id === id);
    if (from < 0) return;

    const [task] = tasks.splice(from, 1);
    task.status = status;

    const target = beforeId ? tasks.findIndex((t) => t.id === beforeId) : -1;
    if (target >= 0) tasks.splice(target, 0, task);
    else tasks.push(task);

    saveTasks();
    render();
  }

  function shiftTask(id, direction) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const next = STATUSES[STATUSES.indexOf(task.status) + direction];
    if (next) {
      moveTask(id, next);
      focusAction(id, direction > 0 ? 'next' : 'prev');
    }
  }

  function removeTasks(predicate, message) {
    const removed = [];
    tasks = tasks.filter((task, index) => {
      if (predicate(task)) {
        removed.push({ task, index });
        return false;
      }
      return true;
    });
    if (!removed.length) return;

    saveTasks();
    render();
    showToast(message(removed.length), () => {
      // Reinsere em ordem crescente para recuperar as posições originais.
      removed.forEach(({ task, index }) => tasks.splice(index, 0, task));
      saveTasks();
      render();
    });
  }

  function startEdit(id) {
    editingId = id;
    render();
  }

  function commitEdit(value, { refocus = false } = {}) {
    const id = editingId;
    editingId = null;
    const text = value.trim();
    const task = tasks.find((t) => t.id === id);

    if (task && text && text !== task.title) {
      task.title = text;
      saveTasks();
    }
    render();
    if (refocus && id) focusAction(id, 'edit');
  }

  function cancelEdit() {
    const id = editingId;
    editingId = null;
    render();
    if (id) focusAction(id, 'edit');
  }

  // ---------- Aviso com "Desfazer" ----------
  function showToast(message, onUndo) {
    toastMessage.textContent = message;
    toast.hidden = false;
    toastUndo.onclick = () => {
      onUndo();
      hideToast();
    };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 6000);
  }

  function hideToast() {
    toast.hidden = true;
    clearTimeout(toastTimer);
  }

  // ---------- Tema ----------
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeButton.textContent = theme === 'dark' ? 'Tema claro' : 'Tema escuro';
  }

  themeButton.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (error) {
      /* sem armazenamento: o tema vale só nesta sessão */
    }
  });

  // ---------- Eventos: formulário e filtros ----------
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const title = String(data.get('title')).trim();
    if (!title) {
      titleInput.focus();
      return;
    }
    addTask({ title, priority: data.get('priority'), due: data.get('due') });
    titleInput.value = '';
    titleInput.focus();
  });

  searchInput.addEventListener('input', () => {
    filters.query = searchInput.value.trim().toLowerCase();
    render();
  });

  priorityFilter.addEventListener('change', () => {
    filters.priority = priorityFilter.value;
    render();
  });

  clearDoneButton.addEventListener('click', () => {
    removeTasks(
      (t) => t.status === 'done',
      (n) => (n === 1 ? '1 tarefa concluída removida.' : `${n} tarefas concluídas removidas.`)
    );
  });

  // ---------- Eventos: cartões (delegação) ----------
  board.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const id = button.closest('.task').dataset.id;

    switch (button.dataset.action) {
      case 'prev':
        shiftTask(id, -1);
        break;
      case 'next':
        shiftTask(id, 1);
        break;
      case 'edit':
        startEdit(id);
        break;
      case 'delete':
        removeTasks((t) => t.id === id, () => 'Tarefa removida.');
        break;
    }
  });

  board.addEventListener('keydown', (event) => {
    if (!event.target.matches('.task-edit')) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      commitEdit(event.target.value, { refocus: true });
    } else if (event.key === 'Escape') {
      cancelEdit();
    }
  });

  board.addEventListener('focusout', (event) => {
    if (event.target.matches('.task-edit') && editingId) {
      commitEdit(event.target.value);
    }
  });

  // ---------- Eventos: arrastar e soltar ----------
  function clearDragState() {
    $$('.column.is-over').forEach((column) => column.classList.remove('is-over'));
    $$('.task.is-dragging').forEach((card) => card.classList.remove('is-dragging'));
  }

  // Retorna o primeiro cartão cujo ponto médio está abaixo do cursor.
  function getCardAfter(list, y) {
    const cards = $$('.task:not(.is-dragging)', list);
    return (
      cards.find((card) => {
        const box = card.getBoundingClientRect();
        return y < box.top + box.height / 2;
      }) || null
    );
  }

  board.addEventListener('dragstart', (event) => {
    const card = event.target.closest('.task');
    if (!card) return;
    draggingId = card.dataset.id;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', draggingId);
    requestAnimationFrame(() => card.classList.add('is-dragging'));
  });

  board.addEventListener('dragend', () => {
    draggingId = null;
    clearDragState();
  });

  board.addEventListener('dragover', (event) => {
    const column = event.target.closest('.column');
    if (!column || !draggingId) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    $$('.column.is-over').forEach((c) => c !== column && c.classList.remove('is-over'));
    column.classList.add('is-over');
  });

  board.addEventListener('dragleave', (event) => {
    if (!board.contains(event.relatedTarget)) {
      $$('.column.is-over').forEach((column) => column.classList.remove('is-over'));
    }
  });

  board.addEventListener('drop', (event) => {
    const column = event.target.closest('.column');
    if (!column || !draggingId) return;
    event.preventDefault();

    const before = getCardAfter($('.task-list', column), event.clientY);
    moveTask(draggingId, column.dataset.status, before ? before.dataset.id : null);
    draggingId = null;
    clearDragState();
  });

  // ---------- Sincroniza entre abas ----------
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      tasks = loadTasks();
      render();
    }
  });

  // ---------- Início ----------
  applyTheme(document.documentElement.dataset.theme || 'light');
  render();
})();
