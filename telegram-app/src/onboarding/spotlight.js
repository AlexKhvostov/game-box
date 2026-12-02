// ONB01: presentation only. Eligibility, RC, account progress live in the client.
let nextId = 0;
const active = new WeakMap();
const text = (tag, value, className) => {
  const element = document.createElement(tag);
  element.textContent = value;
  if (className) element.className = className;
  return element;
};

export function showOnboarding(host, scenario, {onClose = () => {}} = {}) {
  active.get(host)?.destroy();
  if (!host?.isConnected) throw new Error('Onboarding host must be connected');
  const items = scenario.items;
  if (!Array.isArray(items) || items.length < 1 || items.length > 2) throw new Error('Use one or two onboarding items');
  const targets = items.map(item => host.querySelector(item.target));
  if (targets.some(target => !target)) throw new Error('Onboarding target is missing');
  const initialRoot = host.getBoundingClientRect();
  if (!initialRoot.width || !initialRoot.height || targets.some(target => {
    const rect = target.getBoundingClientRect();
    return !rect.width || !rect.height || rect.left < initialRoot.left || rect.right > initialRoot.right || rect.top < initialRoot.top || rect.bottom > initialRoot.bottom;
  })) throw new Error('Onboarding targets must be visible inside the arena');
  const previousFocus = document.activeElement;
  const layer = text('div', '', 'onb-layer');
  const shade = text('div', '', 'onb-shade');
  shade.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('onb-arrows');
  svg.setAttribute('aria-hidden', 'true');
  const panel = text('section', '', 'onb-panel');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  const id = `onb-title-${++nextId}`;
  const title = text('h2', scenario.title);
  title.id = id;
  panel.setAttribute('aria-labelledby', id);
  panel.append(title);
  const scenes = text('div', '', 'onb-scenes');
  scenes.dataset.count = items.length;
  items.forEach(item => {
    const figure = document.createElement('figure');
    const image = document.createElement('img');
    image.src = item.image;
    image.alt = item.alt;
    image.width = 420;
    image.height = 280;
    const caption = document.createElement('figcaption');
    caption.append(text('strong', item.title), text('span', item.caption));
    figure.append(image, caption);
    scenes.append(figure);
  });
  panel.append(scenes);
  const instruction = text('p', scenario.instruction, 'onb-instruction');
  instruction.id = `${id}-instruction`;
  panel.setAttribute('aria-describedby', instruction.id);
  panel.append(instruction);
  if (scenario.note) panel.append(text('p', scenario.note, 'onb-note'));
  const close = text('button', scenario.closeLabel || 'Понятно, спасибо', 'onb-close');
  close.type = 'button';
  panel.append(close);
  layer.append(shade, svg, panel);
  const siblings = [...host.children].map(element => ({element, inert: element.inert}));
  host.classList.add('onb-host', 'onb-open');
  host.append(layer);
  siblings.forEach(({element}) => {element.inert = true;});
  targets.forEach(target => target.classList.add('onb-target-lit'));
  let disposed = false;
  function layout() {
    if (disposed) return;
    const root = host.getBoundingClientRect();
    const rects = targets.map(target => target.getBoundingClientRect());
    const bottom = Math.max(...rects.map(rect => rect.bottom - root.top));
    // Keep room for arrows, while allowing content to grow with larger text.
    const top = Math.min(Math.max(root.width * .65, bottom + 64), Math.max(bottom + 32, root.height - 140));
    panel.style.top = `${top}px`;
    panel.style.maxHeight = `${Math.max(80, root.height - top - 16)}px`;
    svg.setAttribute('viewBox', `0 0 ${root.width} ${host.clientHeight}`);
    const box = panel.getBoundingClientRect();
    svg.replaceChildren();
    rects.forEach((rect, index) => {
      const endX = rect.left + rect.width / 2 - root.left;
      const endY = rect.bottom - root.top + 12;
      const startX = box.left - root.left + box.width * (rects.length === 1 ? .5 : index === 0 ? .35 : .65);
      const startY = box.top - root.top - 15;
      const curve = document.createElementNS(svg.namespaceURI, 'path');
      curve.setAttribute('d', `M ${startX} ${startY} Q ${endX} ${startY + 14} ${endX} ${endY}`);
      curve.setAttribute('fill', 'none');
      svg.append(curve);
      const head = document.createElementNS(svg.namespaceURI, 'path');
      head.setAttribute('d', `M ${endX-6} ${endY+8} L ${endX} ${endY} L ${endX+6} ${endY+8}`);
      head.setAttribute('fill', 'none');
      svg.append(head);
    });
  }
  function destroy() {
    if (disposed) return;
    disposed = true;
    observer.disconnect();
    window.removeEventListener('resize', layout);
    layer.removeEventListener('keydown', keydown);
    targets.forEach(target => target.classList.remove('onb-target-lit'));
    siblings.forEach(({element, inert}) => {element.inert = inert;});
    layer.remove();
    host.classList.remove('onb-open');
    active.delete(host);
    if (previousFocus?.isConnected) previousFocus.focus({preventScroll: true});
  }
  function dismiss(reason) {destroy(); onClose({id: scenario.id, reason});}
  function keydown(event) {
    if (event.key === 'Escape') {event.preventDefault(); dismiss('escape');}
    if (event.key === 'Tab') {event.preventDefault(); close.focus({preventScroll: true});}
  }
  const observer = new ResizeObserver(layout);
  observer.observe(host);
  observer.observe(panel);
  targets.forEach(target => observer.observe(target));
  window.addEventListener('resize', layout);
  layer.addEventListener('keydown', keydown);
  close.addEventListener('click', () => dismiss('acknowledged'));
  const controller = {destroy, layout};
  active.set(host, controller);
  layout();
  close.focus({preventScroll: true});
  return controller;
}
