(() => {
  const template = document.getElementById('fokkaha-intro-template');
  if (!template || !('content' in template)) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'fokkaha_intro_seen';
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch {
    // Without session storage, avoid showing the intro on every navigation.
    return;
  }
  if (motion.matches) return;

  const overlay = template.content.firstElementChild.cloneNode(true);
  const find = (selector) => overlay.querySelector(selector);
  const skip = find('.intro-skip');
  const timer = find('.intro-timer span');
  const caption = find('.intro-caption');
  const progress = find('.intro-progress span');
  const main = find('.intro-main');
  const core = find('.intro-core');
  const student = find('.intro-student');
  const subjects = [...overlay.querySelectorAll('.intro-subject')];
  const outgoing = find('.intro-outgoing');
  const incoming = find('.intro-incoming');
  const shockwave = find('.intro-shockwave');
  const flash = find('.intro-flash');
  const captions = [
    'من بكالوريا تبدأ رحلة المعرفة',
    'أربع مواد، وكل مادة لها طريقها',
    'الطالب يحاول الوصول إلى المعرفة',
    'فكّها تربط الطالب بكل المواد',
    'المعرفة تتجمع لتمنح الطالب قوة الانطلاق',
    'جاهز تبدأ رحلتك؟'
  ];
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const part = (t, start, end) => clamp((t - start) / (end - start));
  const smooth = (n) => n * n * (3 - 2 * n);
  const setOpacity = (element, value) => { element.style.opacity = String(clamp(value)); };
  const draw = (group, amount, opacity) => {
    setOpacity(group, opacity);
    group.querySelectorAll('path').forEach((path) => {
      path.style.strokeDashoffset = String(1 - amount);
    });
  };

  const previousFocus = document.activeElement;
  const scrollStyles = [document.documentElement, document.body].map((element) => ({
    element,
    value: element.style.getPropertyValue('overflow'),
    priority: element.style.getPropertyPriority('overflow')
  }));
  const siblings = [...document.body.children].map((element) => ({
    element,
    inert: element.inert
  }));
  scrollStyles.forEach(({ element }) => element.style.setProperty('overflow', 'hidden'));
  siblings.forEach(({ element }) => { element.inert = true; });
  document.body.appendChild(overlay);

  let frame = 0;
  let closed = false;
  let lastCaption = -1;
  const close = () => {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(frame);
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('pagehide', close);
    motion.removeEventListener('change', onMotion);
    overlay.remove();
    siblings.forEach(({ element, inert }) => { element.inert = inert; });
    scrollStyles.forEach(({ element, value, priority }) => {
      if (value) element.style.setProperty('overflow', value, priority);
      else element.style.removeProperty('overflow');
    });
    if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
      previousFocus.focus({ preventScroll: true });
    }
  };
  const onKey = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      skip.focus();
    }
  };
  const onMotion = () => { if (motion.matches) close(); };
  skip.addEventListener('click', close, { once: true });
  document.addEventListener('keydown', onKey, true);
  window.addEventListener('pagehide', close, { once: true });
  motion.addEventListener('change', onMotion);
  skip.focus({ preventScroll: true });

  const started = performance.now();
  const render = (now) => {
    if (closed) return;
    const t = Math.min(20, (now - started) / 1000);
    if (t >= 20) {
      close();
      return;
    }
    timer.textContent = String(Math.floor(t)).padStart(2, '0');
    progress.style.transform = 'scaleX(' + t / 20 + ')';
    const phase = t < 3.5 ? 0 : t < 7.5 ? 1 : t < 11 ? 2 : t < 14.5 ? 3 : t < 18.8 ? 4 : 5;
    if (phase !== lastCaption) {
      caption.textContent = captions[phase];
      lastCaption = phase;
    }

    const zoom = 1 + 2.3 * (1 - smooth(part(t, 0, 3.5)));
    main.style.setProperty('--orb-scale', String(zoom));
    setOpacity(main, 1 - smooth(part(t, 11, 11.35)));
    subjects.forEach((orb, index) => {
      const appear = smooth(part(t, 3.5 + index, 4.05 + index));
      setOpacity(orb, appear);
      orb.style.setProperty('--orb-scale', String(0.75 + 0.25 * appear));
    });

    const enter = smooth(part(t, 7.5, 9.8));
    const push = smooth(part(t, 9.8, 11));
    const y = 115 - 45 * enter + (86.4706 - 70) * push;
    student.style.top = y + '%';
    const charge = smooth(part(t, 14.5, 18.8));
    const shake = charge * 3 * Math.sin(t * 65);
    student.style.setProperty('--orb-scale', String(1 + 0.55 * charge));
    student.style.setProperty('--shake', shake + 'px');
    student.style.boxShadow = 'inset 0 1px 8px #b9e8ff42, 0 0 ' +
      (20 + 55 * charge) + 'px rgba(52,211,153,' + (0.3 + 0.7 * charge) + ')';
    setOpacity(student, smooth(part(t, 7.5, 8.1)));

    const coreIn = smooth(part(t, 11, 11.4));
    setOpacity(core, coreIn);
    core.style.setProperty('--orb-scale', String(0.8 + 0.2 * coreIn));
    const out = smooth(part(t, 11, 14.5));
    const redirect = smooth(part(t, 14.5, 15.4));
    draw(outgoing, out, coreIn * (1 - redirect));
    draw(incoming, redirect, redirect * (0.78 + 0.22 * Math.sin(t * 12)));

    const burst = part(t, 18.8, 20);
    if (burst > 0) {
      shockwave.style.transform = 'translate(-50%, -50%) scale(' + (1 + 8 * smooth(burst)) + ')';
      setOpacity(shockwave, 1 - burst);
      setOpacity(flash, burst < 0.22 ? smooth(burst / 0.22) : 1 - smooth((burst - 0.22) / 0.78));
    }
    setOpacity(overlay, 1 - smooth(part(t, 19.4, 20)));
    frame = requestAnimationFrame(render);
  };
  render(started);
})();
