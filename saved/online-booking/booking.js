// послуга / лікар з будь-якої кнопки → одразу у форму запису
const svcSelect = document.getElementById('fService');
const docSelect = document.getElementById('fDoctor');
document.addEventListener('click', e => {
  const s = e.target.closest('[data-svc]'), d = e.target.closest('[data-doc]');
  if (s && svcSelect) {
    const v = s.dataset.svc;
    if (![...svcSelect.options].some(o => o.value === v)) svcSelect.add(new Option(v, v), svcSelect.options.length - 1);
    svcSelect.value = v;
  }
  if (d && docSelect) docSelect.value = d.dataset.doc;
});

// слоти (демо)
const submit = document.querySelector('#bookForm button[type=submit]');
document.querySelectorAll('.slot').forEach(b => b.onclick = () => {
  document.querySelectorAll('.slot').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
  submit.querySelector('.bt').textContent = T('Записатися на ', 'Book for ') + b.textContent;
});
document.getElementById('bookForm').onsubmit = e => { e.preventDefault(); submit.querySelector('.bt').textContent = T('Заявку надіслано ✓ (демо)', 'Request sent ✓ (demo)'); };
