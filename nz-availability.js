(() => {
  'use strict';
  const calendar = window.AvailabilityCalendar;
  const root = document.getElementById('nz-availability');
  const form = document.getElementById('nz-booking-enquiry');
  const enquiry = document.getElementById('nz-enquiry-modal');
  if (!root || !form || !enquiry || !calendar) return;

  const openCalendar = () => {
    if (!root.open) root.showModal();
    document.getElementById('nz-availability-title').focus();
  };
  document.querySelectorAll('[data-open-nz-availability]').forEach(button => button.addEventListener('click', openCalendar));
  root.querySelector('[data-close-nz-availability]').addEventListener('click', () => root.close());
  root.addEventListener('click', event => { if (event.target === root) root.close(); });
  enquiry.querySelector('.jp-modal-close').addEventListener('click', () => enquiry.close());
  enquiry.addEventListener('click', event => { if (event.target === enquiry) enquiry.close(); });
  const followHash = () => { if (location.hash === '#nz-availability') openCalendar(); };
  window.addEventListener('hashchange', followHash);
  followHash();

  const grid = root.querySelector('[data-calendar]');
  const monthLabel = root.querySelector('[data-month]');
  const previous = root.querySelector('[data-previous]');
  const next = root.querySelector('[data-next]');
  const notice = root.querySelector('[data-calendar-notice]');
  const nextStep = root.querySelector('[data-continue-dates]');
  const summary = root.querySelector('[data-selection-summary]');
  const selected = new Set();
  const label = calendar.labelDate;
  const today = calendar.todayIn('Pacific/Auckland');
  let data, month;

  function updateSelection() {
    const keys = [...selected].sort();
    summary.textContent = keys.length ? keys.map(label).join(' · ') : 'No dates selected';
    nextStep.disabled = !keys.length;
  }

  nextStep.addEventListener('click', () => {
    const keys = [...selected].sort();
    if (!keys.length && data) return;
    if (keys.length) form.elements.dates.value = keys.map(label).join('; ');
    form.dataset.availabilityContext = '';
    document.getElementById('nz-availability-selection').textContent = '';
    root.close();
    enquiry.showModal();
    (keys.length ? form.elements.name : form.elements.dates).focus();
  });

  form.elements.dates.addEventListener('input', () => {
    form.dataset.availabilityContext = '';
    document.getElementById('nz-availability-selection').textContent = '';
  });

  function draw() {
    calendar.renderMonth({data, month, grid, monthLabel, previous, next, labels:{available:'Choose'}, dateSelectionOnly:true, selected, minimumDate:today, pastLabel:'Past / closed', onSelect:(key, button) => {
      if (selected.has(key)) selected.delete(key); else selected.add(key);
      button.setAttribute('aria-pressed', String(selected.has(key)));
      button.classList.toggle('selected', selected.has(key));
      updateSelection();
    }});
  }

  function move(amount) {
    month = calendar.moveMonth(month, amount);
    draw();
  }
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));

  calendar.fetchData('nz-availability.json')
    .then(value => {
      data = value;
      month = today < data.seasonStart ? data.seasonStart.slice(0,7) : today > data.seasonEnd ? data.seasonEnd.slice(0,7) : today.slice(0,7);
      draw();
      notice.textContent = 'Dates are in New Zealand local time.';
    })
    .catch(error => {
      console.error('NZ availability calendar load failed', error);
      grid.replaceChildren();
      previous.disabled = true;
      next.disabled = true;
      monthLabel.textContent = 'Choose dates in the enquiry form';
      notice.textContent = 'The date picker could not be loaded. Continue to enter your preferred dates manually.';
      nextStep.disabled = false;
    });
})();
