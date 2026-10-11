(() => {
  for (const group of document.querySelectorAll('[data-readout-progress]')) {
    const steps = [...group.querySelectorAll('[data-pick-step]')];
    const panels = [...group.querySelectorAll('[data-step-content]')];
    const position = group.querySelector('[data-step-position]');
    const next = group.querySelector('[data-next-step]');
    let current = 0;
    const select = index => {
      if (index < 0 || index >= steps.length) return;
      current = index;
      steps.forEach((button, i) => {
        if (i === current) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
        button.setAttribute('aria-expanded', String(i === current));
      });
      panels.forEach((panel, i) => { panel.hidden = i !== current; });
      position.textContent = `${current + 1} / ${steps.length} · ${steps[current].querySelector('.readout-step-label').textContent.trim()}`;
      next.disabled = current === steps.length - 1;
      next.textContent = next.disabled ? '已到最后一步' : '看下一步 →';
    };
    steps.forEach((button, i) => button.addEventListener('click', () => select(i)));
    next.addEventListener('click', () => select(current + 1));
    select(0);
  }
})();
