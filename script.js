// Rallye du Pyla — interactions

/* ----------------------------------------------------------
   Hero slider / carousel
---------------------------------------------------------- */
(() => {
  const slides = document.querySelectorAll('.hero-slide');
  const dotsWrap = document.querySelector('.hero-dots');
  const cta = document.getElementById('join-cta');
  const ctaText = cta?.querySelector('[data-cta-text]');
  const prevBtn = document.querySelector('.hero-prev');
  const nextBtn = document.querySelector('.hero-next');
  if (!slides.length || !dotsWrap) return;

  const DURATION = 700;
  const EASING = 'cubic-bezier(.4,0,.2,1)';
  let current = 0;
  let timer = null;
  let animating = false;

  function setSlidePos(slide, x, animate) {
    if (animate) {
      slide.style.transition = `transform ${DURATION}ms ${EASING}, opacity ${DURATION}ms ${EASING}`;
    } else {
      slide.style.transition = 'none';
    }
    slide.style.transform = `translateX(${x})`;
    slide.style.opacity = x === '0%' ? '1' : '0';
  }

  slides.forEach((s, i) => {
    setSlidePos(s, i === 0 ? '0%' : '100%', false);
    if (i === 0) s.classList.add('is-active');

    const dot = document.createElement('button');
    dot.className = 'hero-dot' + (i === 0 ? ' is-active' : '');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });
  const dots = dotsWrap.querySelectorAll('.hero-dot');

  function goTo(idx) {
    if (idx < 0) idx = slides.length - 1;
    if (idx >= slides.length) idx = 0;
    if (idx === current || animating) return;

    let forward;
    if (current === slides.length - 1 && idx === 0) forward = true;
    else if (current === 0 && idx === slides.length - 1) forward = false;
    else forward = idx > current;
    const prevSlide = slides[current];
    const nextSlide = slides[idx];

    animating = true;
    dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));

    setSlidePos(nextSlide, forward ? '100%' : '-100%', false);
    nextSlide.classList.add('is-active');
    void nextSlide.offsetWidth;

    setSlidePos(prevSlide, forward ? '-100%' : '100%', true);
    setSlidePos(nextSlide, '0%', true);

    setTimeout(() => {
      prevSlide.classList.remove('is-active');
      prevSlide.style.transition = 'none';
      animating = false;
    }, DURATION + 50);

    const video = slides[0].querySelector('video');
    if (video) {
      if (idx === 0) video.play().catch(() => {});
      else video.pause();
    }

    const slide = slides[idx];
    if (ctaText) ctaText.textContent = slide.dataset.cta || 'Voir le calendrier';
    if (cta) {
      cta.href = slide.dataset.href || '#calendrier';
      cta.classList.toggle('is-disabled-look', slide.dataset.status === 'complet');
    }

    current = idx;
    resetTimer();
  }

  function resetTimer() {
    clearInterval(timer);
    timer = setInterval(() => goTo((current + 1) % slides.length), 6000);
  }

  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1));

  let startX = 0;
  const card = document.querySelector('.hero-card');
  card?.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  card?.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(current + (diff > 0 ? 1 : -1));
  }, { passive: true });

  goTo(0, true);
})();

/* ----------------------------------------------------------
   Burger menu
---------------------------------------------------------- */
(() => {
  const burger = document.querySelector('.burger');
  const menu = document.querySelector('.mobile-menu');
  if (!burger || !menu) return;

  burger.addEventListener('click', () => {
    const open = burger.classList.toggle('is-open');
    menu.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
  });

  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      burger.classList.remove('is-open');
      menu.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', e => {
    if (!burger.contains(e.target) && !menu.contains(e.target)) {
      burger.classList.remove('is-open');
      menu.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });
})();

/* ----------------------------------------------------------
   Smooth scroll
---------------------------------------------------------- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const tgt = document.querySelector(id);
    if (!tgt) return;
    e.preventDefault();
    tgt.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ----------------------------------------------------------
   Reveal on scroll
---------------------------------------------------------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      en.target.classList.add('in');
      io.unobserve(en.target);
    }
  });
}, { threshold: 0.10 });

document.querySelectorAll('.section-head, .events-grid, .saison-text, .saison-figure, .gallery-grid, .club-card, .calendar-card').forEach(el => {
  el.classList.add('reveal');
  io.observe(el);
});

/* ----------------------------------------------------------
   Tabs filter (events)
---------------------------------------------------------- */
const tabs = document.querySelectorAll('.tab');
tabs.forEach(t => {
  t.addEventListener('click', () => {
    tabs.forEach(x => x.classList.remove('tab-active'));
    t.classList.add('tab-active');
    const filter = t.dataset.filter;
    document.querySelectorAll('.event-card').forEach(card => {
      const cat = card.dataset.cat || '';
      card.style.display = (filter === 'all' || cat === filter) ? '' : 'none';
    });
  });
});

/* ----------------------------------------------------------
   Lazy-play videos only when visible
---------------------------------------------------------- */
const vidObs = new IntersectionObserver(entries => {
  entries.forEach(en => {
    const v = en.target;
    if (en.isIntersecting) {
      if (!v.dataset.loaded) {
        v.dataset.loaded = '1';
        v.load();
      }
      v.play().catch(()=>{});
    } else {
      v.pause();
    }
  });
}, { threshold: 0.25 });
document.querySelectorAll('.event-media video').forEach(v => vidObs.observe(v));

/* ==========================================================
   CALENDAR
========================================================== */
const TODAY = new Date('2026-05-02T00:00:00');
const MONTHS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const MONTHS_ABBR = ['JAN','FÉV','MAR','AVR','MAI','JUN','JUI','AOÛ','SEP','OCT','NOV','DÉC'];

const EVENTS = [
  { date: '2026-05-03', start: '09:00', end: '12:00', name: 'Les Rallye Pyla Coffee', place: 'Plage du Moulleau', cat: 'café', img: 'assets/events/coffee.jpg' },
  { date: '2026-05-14', start: '18:30', end: '21:00', name: 'Apéro Capot', place: 'Port du Rocher', cat: 'café', img: 'assets/events/apero-capot.jpg' },
  { date: '2026-06-04', start: '18:30', end: '21:00', name: 'Apéro Capot', place: 'Cap Ferret', cat: 'café', img: 'assets/events/apero-capot.jpg' },
  { date: '2026-06-07', start: '09:00', end: '12:00', name: 'Les Rallye Pyla Coffee', place: 'Plage du Moulleau', cat: 'café', img: 'assets/events/coffee.jpg' },
  { date: '2026-06-18', end_date: '2026-06-20', name: 'La Noctambule', place: 'Départ Arcachon', cat: 'rallye', img: 'assets/events/noctambule.jpg' },
  { date: '2026-07-05', start: '09:00', end: '12:00', name: 'Les Rallye Pyla Coffee', place: 'Plage du Moulleau', cat: 'café', img: 'assets/events/coffee.jpg' },
  { date: '2026-07-12', start: '10:00', end: '12:00', name: 'Paddock café', place: 'Collection privée Bordeaux', cat: 'café', img: 'assets/events/paddock.jpg' },
  { date: '2026-09-06', start: '09:00', end: '12:00', name: 'Les Rallye Pyla Coffee', place: 'Plage du Moulleau', cat: 'café', img: 'assets/events/coffee.jpg' },
  { date: '2026-09-17', end_date: '2026-09-20', name: 'Le GT Tour', place: 'Pyrénées vers Aubrac', cat: 'rallye', img: 'assets/events/gt-tour.jpg' },
  { date: '2026-10-04', start: '09:00', end: '12:00', name: 'Les Rallye Pyla Coffee', place: 'Plage du Moulleau', cat: 'café', img: 'assets/events/coffee.jpg' },
  { date: '2026-10-18', start: '09:00', end: '17:00', name: 'Les Chapeaux de Roues', place: 'Circuit privé', cat: 'rallye', img: 'assets/events/chapeaux.jpg' },
  { date: '2026-11-08', start: '09:00', end: '12:00', name: 'Les Rallye Pyla Coffee', place: 'Plage du Moulleau', cat: 'café', img: 'assets/events/coffee.jpg' },
  { date: '2026-12-12', start: '19:30', end: '23:30', name: 'Dîner de Noël', place: 'À huis clos, sur invitation', cat: 'café', img: 'assets/hero-car.jpg' },
];

const grid = document.querySelector('[data-grid]');
const monthLabel = document.querySelector('[data-month]');
const eventsList = document.querySelector('[data-events]');
let viewYear = TODAY.getFullYear();
let viewMonth = TODAY.getMonth();
let activeKey = null;

function getMonday(d) {
  const r = new Date(d);
  const day = r.getDay();
  r.setDate(r.getDate() - ((day + 6) % 7));
  return r;
}
let weekStart = getMonday(TODAY);

const weekMQ = window.matchMedia('(max-width: 760px)');
let weekMode = weekMQ.matches;
weekMQ.addEventListener('change', e => {
  weekMode = e.matches;
  renderGrid();
  renderEvents();
});

function ymd(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,'0');
  const dd = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${dd}`;
}

function eventsForDate(key) {
  return EVENTS.filter(ev => {
    if (ev.date === key) return true;
    if (ev.end_date) {
      return key >= ev.date && key <= ev.end_date;
    }
    return false;
  });
}

function isSameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function renderGrid() {
  grid.innerHTML = '';

  if (weekMode) {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    const first = days[0], last = days[6];
    const fm = first.getMonth(), lm = last.getMonth();
    const yr = last.getFullYear();
    if (fm === lm) {
      monthLabel.innerHTML = `${first.getDate()} – ${last.getDate()} ${MONTHS[fm]} <em>${yr}</em>`;
    } else {
      monthLabel.innerHTML = `${first.getDate()} ${MONTHS_ABBR[fm].toLowerCase()} – ${last.getDate()} ${MONTHS_ABBR[lm].toLowerCase()} <em>${yr}</em>`;
    }
    days.forEach(d => grid.appendChild(makeCell(d, false)));
  } else {
    monthLabel.innerHTML = `${MONTHS[viewMonth]} <em>${viewYear}</em>`;
    const first = new Date(viewYear, viewMonth, 1);
    const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate();
    const startDow = (first.getDay() + 6) % 7;

    for (let i = 0; i < startDow; i++)
      grid.appendChild(makeCell(new Date(viewYear, viewMonth, -startDow + i + 1), true));
    for (let d = 1; d <= lastDay; d++)
      grid.appendChild(makeCell(new Date(viewYear, viewMonth, d), false));
    const total = startDow + lastDay;
    const rest = 42 - total;
    for (let i = 1; i <= rest; i++)
      grid.appendChild(makeCell(new Date(viewYear, viewMonth + 1, i), true));
  }
}

function makeCell(date, isOut) {
  const cell = document.createElement('button');
  cell.className = 'cal-day';
  cell.type = 'button';
  if (isOut) cell.classList.add('cal-out');
  if (isSameDay(date, TODAY)) cell.classList.add('cal-today');

  const key = ymd(date);
  const evs = eventsForDate(key);
  if (evs.length && !isOut) {
    cell.classList.add('has-event');
    cell.dataset.key = key;
    if (evs[0].img) {
      cell.classList.add('has-img');
      cell.style.backgroundImage = `url(${evs[0].img})`;
    }
  }
  if (key === activeKey) cell.classList.add('is-active');

  const num = document.createElement('span');
  num.textContent = date.getDate();
  cell.appendChild(num);

  if (evs.length && !isOut) {
    cell.addEventListener('click', () => {
      activeKey = activeKey === key ? null : key;
      renderGrid();
      renderEvents();
    });
  }
  return cell;
}

function formatRelative(date) {
  const diff = Math.floor((date - TODAY) / 86400000);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return 'Demain';
  if (diff > 1 && diff < 7) return `Dans ${diff} jours`;
  return null;
}

function renderEvents() {
  eventsList.innerHTML = '';
  let list = activeKey ? eventsForDate(activeKey) : EVENTS.filter(ev => {
    const end = ev.end_date || ev.date;
    return new Date(end) >= TODAY;
  }).slice(0, 4);

  if (!list.length) {
    eventsList.innerHTML = `<p style="color: var(--ink-mute); font-size: 13.5px;">Aucun rendez vous ce jour. Cliquez sur une autre date du calendrier.</p>`;
    return;
  }

  list.forEach(ev => {
    const card = document.createElement('div');
    card.className = 'cal-event';
    if (activeKey === ev.date) card.classList.add('is-active');

    const startDate = new Date(ev.date);
    const isRallye = ev.cat === 'rallye';
    const day = startDate.getDate();
    const month = MONTHS_ABBR[startDate.getMonth()];

    const rel = formatRelative(startDate);

    let timeLine;
    if (ev.end_date) {
      const ed = new Date(ev.end_date);
      timeLine = `${day} → ${ed.getDate()} ${MONTHS[ed.getMonth()].toLowerCase()}`;
    } else if (ev.start && ev.end) {
      timeLine = `${ev.start.replace(':','h')} → ${ev.end.replace(':','h')}`;
    } else {
      timeLine = '';
    }

    card.innerHTML = `
      <div class="cal-event-date ${isRallye ? 'is-rallye' : ''}">
        <span class="day">${day}</span>
        <span class="month">${month}</span>
      </div>
      <div class="cal-event-body">
        <span class="when">${timeLine}${rel ? ` <span class="badge-tomorrow">${rel}</span>` : ''}</span>
        <h4>${ev.name}</h4>
        <span class="place">${ev.place}</span>
      </div>
    `;

    card.addEventListener('click', () => {
      const eventsSection = document.getElementById('events');
      if (eventsSection) eventsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    eventsList.appendChild(card);
  });
}

document.querySelectorAll('.cal-nav').forEach(btn => {
  btn.addEventListener('click', () => {
    const dir = parseInt(btn.dataset.dir, 10);
    if (weekMode) {
      weekStart.setDate(weekStart.getDate() + dir * 7);
    } else {
      viewMonth += dir;
      if (viewMonth < 0) { viewMonth = 11; viewYear--; }
      if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    }
    renderGrid();
  });
});

if (grid && monthLabel && eventsList) {
  renderGrid();
  renderEvents();
}
