'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// One accessible list, plus its visual continuation for the scrolling strip.
function setupProviders(root) {
  const list = $('#service-list',root);
  const copy = list.cloneNode(true);
  copy.removeAttribute('id');
  copy.setAttribute('aria-hidden','true');
  list.after(copy);
  const toggle = $('.providers-toggle',root);
  toggle.addEventListener('click', () => {
    const paused = root.classList.toggle('paused');
    toggle.setAttribute('aria-label', paused ? 'Возобновить прокрутку логотипов' : 'Приостановить прокрутку логотипов');
  });
  new IntersectionObserver(([entry]) => {
    root.classList.toggle('in-view',entry.isIntersecting);
  }).observe(root);
  root.classList.add('loop');
  toggle.hidden = false;
}
setupProviders($('.providers'));

function galleryTab(id) {
  return $('.gallery-tab[data-tool="' + id + '"]');
}
// Application views are local captures with a sample project collection.
const dialog = $('#screens');
const zoom = $('#zoom');
const capture = $('#capture');
const screenDetails = {
  'viewer-grid': {
    title: 'Сетка файлов',
    alt: 'Шесть изображений из папки «Летняя коллекция» в сетке VIEWER. Выбран файл «01 Волна.jpg».'
  },
  'viewer-zoom': {
    title: 'Масштаб в VIEWER',
    alt: 'Фотография апельсина увеличена до 150%. Внизу справа находятся кнопки масштабирования и просмотра в масштабе 1:1.'
  },
  'viewer-convert': {
    title: 'Конвертация PNG в JPG',
    alt: 'Панель переименования и конвертации в VIEWER. Для трёх изображений выбрано создание копий JPG с новыми именами.'
  },
  'prompt-and-examples': {
    title: 'Промпт и примеры',
    alt: 'В Visual Keyworder промпт и набор примеров можно выбрать отдельно. На вкладке «Примеры» показаны заголовок и описание.'
  },
  'keyworder-editor': {
    title: 'Редактор метаданных',
    alt: 'Ключевые слова, заголовок и описание снимка волны в редакторе VISUAL KEYWORDER.'
  },
  'keyworder-write': {
    title: 'Запись метаданных в файлы',
    alt: 'В VISUAL KEYWORDER выбраны три изображения с готовыми метаданными. На нижней панели выделена кнопка «Записать в файлы».'
  },
  'demo-viewer': {
    title: 'Деморежим в Viewer',
    alt: 'Десять карточек с примерами проектов во Viewer. Над ними видна пометка «Деморежим».'
  },
  onboarding: {
    title: 'Первый запуск приложения',
    alt: 'Стартовый экран Stock Media Studio. Слева кнопка «Выбрать папку с проектами», справа пример папки STOCK с тремя проектами.'
  },
  'start-folder': {
    title: 'Папка проектов',
    alt: 'На примере показана общая папка STOCK. Выберите её целиком. Каждая вложенная папка станет отдельным проектом.'
  }
};
// Center the sorting folders, project card or metadata on narrow screens.
const focalPoints = {
  viewer: [.841,.39], board: [.54,.32], keyworder: [.837,.46],
  'viewer-grid': [.18,.41], 'viewer-zoom': [.77,.95], 'keyworder-write': [.425,.9],
  'demo-viewer': [.15,.27], onboarding: [.2,.58]
};
const screenBody = $('.screen-body');
function centerCapture() {
  if (!dialog.open || !dialog.classList.contains('zoomed')) return;
  const [x,y] = focalPoints[dialog.dataset.view] || [.5,.5];
  screenBody.scrollTo(screenBody.scrollWidth*x - screenBody.clientWidth/2,
                      screenBody.scrollHeight*y - screenBody.clientHeight/2);
}
function setZoom(large) {
  dialog.classList.toggle('zoomed',large);
  zoom.setAttribute('aria-pressed', String(large));
  zoom.setAttribute('aria-label', large ? 'Показать целиком' : 'Увеличить снимок');
  if (large) centerCapture();
  else screenBody.scrollTo(0,0);
}
function showScreen(name, enlarged = false) {
  const details = screenDetails[name];
  dialog.dataset.view = name;
  dialog.classList.toggle('gallery-open',enlarged);
  dialog.classList.toggle('start-capture',name.startsWith('start-'));
  if (details) {
    capture.alt = details.alt;
    $('#screen-title').textContent = details.title;
  } else {
    const logo = galleryTab(name);
    capture.alt = 'Интерфейс ' + $('.wordmark',logo).alt + ' с демонстрационными проектами';
    $('#screen-title').replaceChildren(...$$('img',logo).map(img => img.cloneNode()));
  }
  capture.src = 'assets/screens/' + name + '.png';
  dialog.showModal();
  setZoom(enlarged);
}
capture.addEventListener('load',centerCapture);
window.addEventListener('resize',centerCapture);
$$('[data-screen]').forEach(button => button.addEventListener('click', () => showScreen(button.dataset.screen)));
$('#exit').addEventListener('click',() => dialog.close());
dialog.addEventListener('click',e => { if (e.target === dialog) dialog.close(); });
zoom.addEventListener('click',() => setZoom(!dialog.classList.contains('zoomed')));
capture.addEventListener('click',() => zoom.click());

function setupPicker(group) {
  const choices = $$('button',group);
  function selectScreen(selected) {
    for (const choice of choices) {
      choice.setAttribute('aria-pressed', String(choice === selected));
      document.getElementById(choice.getAttribute('aria-controls')).hidden = choice !== selected;
    }
  }
  choices.forEach((choice,index) => {
    choice.addEventListener('click', () => selectScreen(choice));
    choice.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: choices.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const target = choices[(next + choices.length) % choices.length];
      target.focus();
      selectScreen(target);
    });
  });
  selectScreen(choices[0]);
  group.hidden = false;
}
$$('.picker-tabs').forEach(setupPicker);

// Use local controls only. The hero logo keeps its independent animation.
function setupGallery(root) {
  const tabs = $$('.gallery-tab',root);
  const deck = $('.gallery-deck',root);
  const shots = $$('.gallery-shot',deck);
  const status = $('[role="status"]',root);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0, position, frame;

  // Keep each screen on the nearest side, including across the last/first seam.
  function wrap(distance) {
    return distance - Math.round(distance / shots.length) * shots.length;
  }
  function render(value) {
    position = value;
    shots.forEach((shot,i) => shot.style.setProperty('--slot',wrap(i - value)));
  }
  function settle(previous = active) {
    cancelAnimationFrame(frame);
    const from = position ?? active;
    // Two fast swipes in the same direction should continue around the loop.
    const delta = wrap(active - previous) - wrap(from - previous);
    const duration = 440 * Math.sqrt(Math.abs(delta));
    const start = performance.now();
    function tick(now) {
      if (reducedMotion.matches || now - start >= duration) {
        position = active;
        shots.forEach(shot => shot.style.removeProperty('--slot'));
        deck.classList.remove('moving');
        return;
      }
      const t = Math.max(0,now - start) / duration;
      render(from + delta * (1 - (1 - t) ** 3));
      frame = requestAnimationFrame(tick);
    }
    deck.classList.add('moving');
    tick(start);
  }

  function select(index) {
    const previous = active;
    active = (index + tabs.length) % tabs.length;
    tabs.forEach((tab,i) => {
      const selected = i === active;
      const slot = (i - active + tabs.length) % tabs.length;
      tab.setAttribute('aria-pressed', String(selected));
      shots[i].dataset.position = ['center','right','left'][slot];
      shots[i].tabIndex = selected ? 0 : -1;
      shots[i].setAttribute('aria-label',(selected ? 'Увеличить снимок ' : 'Показать ') + $('.wordmark',tab).alt);
      shots[i].setAttribute('aria-haspopup',selected ? 'dialog' : 'false');
    });
    settle(previous);
    status.textContent = $('.wordmark',tabs[active]).alt + ', экран ' + (active + 1) + ' из ' + tabs.length;
    if (linkedTool() >= 0 && location.hash !== '#' + tabs[active].dataset.tool) {
      history.replaceState(history.state,'','#' + tabs[active].dataset.tool);
    }
  }
  function linkedTool() {
    return tabs.findIndex(tab => tab.dataset.tool === location.hash.slice(1));
  }
  function expand() {
    showScreen(tabs[active].dataset.tool,true);
  }
  // Pointer capture keeps the same gesture when the screen moves under a finger.
  let drag = null, moved = false;
  deck.addEventListener('pointerdown',event=>{
    if (!event.isPrimary || event.button !== 0 || drag) return;
    moved = false;
    if (event.target.closest('.gallery-arrow')) return;
    const target = event.target.closest('.gallery-shot') || deck;
    target.setPointerCapture(event.pointerId);
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, step:shots[active].offsetWidth * .9};
  });
  deck.addEventListener('pointermove',event=>{
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (drag.start === undefined) {
      if (Math.hypot(dx,dy) < 5) return;
      moved = true;
      if (Math.abs(dx) <= Math.abs(dy)) return;
      // A new drag can pick up an unfinished glide at its current angle.
      cancelAnimationFrame(frame);
      drag.start = wrap(position - active);
      deck.classList.add('moving','dragging');
    }
    render(active + Math.max(-1,Math.min(1,drag.start - dx / drag.step)));
  });
  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    const horizontal = drag.start !== undefined;
    drag = null;
    deck.classList.remove('dragging');
    if (event.type === 'pointerup' && Math.hypot(dx,dy) >= 5) moved = true;
    if (event.type === 'pointerup' && Math.abs(dx) > Math.max(40,Math.abs(dy)*1.5)) {
      select(active - Math.sign(dx));
      shots[active].focus({preventScroll:true});
    } else if (horizontal) {
      settle();
    }
  }
  deck.addEventListener('pointerup',endDrag);
  deck.addEventListener('pointercancel',endDrag);
  deck.addEventListener('lostpointercapture',endDrag);

  tabs.forEach((tab,i) => tab.addEventListener('click',()=>select(i)));
  shots.forEach((shot,i) => shot.addEventListener('click',event=>{
    // A release can fire click after a drag. Keyboard clicks have detail 0.
    if (moved && event.detail) return;
    if (i === active) expand();
    else select(i);
  }));
  $('.gallery-prev',root).addEventListener('click',()=>select(active-1));
  $('.gallery-next',root).addEventListener('click',()=>select(active+1));
  root.addEventListener('keydown',event=>{
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    select(active + (event.key === 'ArrowRight' ? 1 : -1));
    if (event.target.closest('.gallery-tabs')) tabs[active].focus({preventScroll:true});
    if (event.target.closest('.gallery-shot')) shots[active].focus({preventScroll:true});
  });
  let touch, touchStart, lastSwipe = -Infinity;
  deck.addEventListener('touchstart',event=>{
    touch = event.touches.length === 1 ? event.touches[0] : null;
    touchStart = event.timeStamp;
  },{passive:true});
  deck.addEventListener('touchcancel',()=>{ touch = null; });
  deck.addEventListener('touchend',event=>{
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (moved) {
      if (event.cancelable) event.preventDefault();
      lastSwipe = event.timeStamp;
      return;
    }
    // A fast swipe can suppress the next native click. Handle one short
    // stationary tap directly, leaving scrolling, pinching and holds alone.
    const button = event.target.closest('button');
    if (button && event.cancelable && touchStart - lastSwipe < 500 &&
        event.timeStamp - touchStart < 350 && Math.hypot(dx,dy) < 10) {
      lastSwipe = -Infinity;
      event.preventDefault();
      button.focus({preventScroll:true});
      button.click();
    }
  },{passive:false});
  window.addEventListener('hashchange', () => {
    const index = linkedTool();
    if (index >= 0) select(index);
  });
  const linked = linkedTool();
  const initial = tabs.findIndex(tab => tab.getAttribute('aria-pressed') === 'true');
  select(linked >= 0 ? linked : initial);
}
setupGallery($('.gallery'));

