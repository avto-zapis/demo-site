{
  const form = get('lead-form');
  const dialog = get('lead-dialog');
  const send = get('lead-send');
  const notice = get('lead-status');
  const open = get('lead-open');
  const close = get('lead-close');
  const booking = JSON.parse(get('atelier-booking-config').textContent);
  const configured = Boolean(booking.url && booking.key && booking.slug && booking.service);
  const demo = booking.mode === 'demo';
  const ownerLink = get('lead-owner');
  const draftKey = demo ? 'atelier-demo-booking-v1' : 'atelier-booking-draft-v1';
  const labels = ['Ниша', 'Стол', 'Место для стула', 'Модель'];
  const contactKeys = ['name', 'phone', 'material', 'comment', 'wishes'];
  let draft = {};
  let selection;
  let busy = false;
  let lastAccepted;
  let inputError = false;

  function readDraft() {
    try { return JSON.parse(sessionStorage.getItem(draftKey) || '{}') || {}; } catch { return {}; }
  }
  function saveDraft() {
    try { sessionStorage.setItem(draftKey, JSON.stringify(draft)); } catch {}
  }
  function config() {
    const [nw, nd, dw, dd, cd] = fields.map(field => field.valueAsNumber);
    return { nw, nd, dw, dd, cd, model: catalog.checked ? 'catalog' : 'custom' };
  }
  function summary(p) {
    return [
      p.nw + ' × ' + p.nd + ' мм',
      p.dw + ' × ' + p.dd + ' мм',
      p.cd + ' мм',
      p.model === 'catalog' ? 'Письменный стол из каталога' : 'Стол по своим размерам',
    ];
  }
  function status(message, error = false) {
    notice.textContent = message;
    notice.classList.toggle('needs-space', error);
  }
  async function bookingFetch(path, body) {
    const response = await fetch(new URL(path, booking.url), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: booking.key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    });
    const data = await response.json();
    return { response, data };
  }

  async function findSlot() {
    const dayInMoscow = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit',
    });
    for (let offset = 0; offset < 14; offset++) {
      const day = dayInMoscow.format(Date.now() + offset * 86400000);
      const { response, data } = await bookingFetch('/rest/v1/rpc/get_available_slots', {
        p_slug: booking.slug, p_service_id: booking.service, p_day: day,
      });
      if (!response.ok || !Array.isArray(data)) throw new Error('slots_unavailable');
      const available = data.find(slot => typeof slot === 'string' && Date.parse(slot) > Date.now());
      if (available) return available;
    }
    return '';
  }

  function buildComment(payload) {
    const values = summary(payload);
    const material = payload.material || 'уточнить';
    const when = new Intl.DateTimeFormat('ru-RU', {
      timeZone: 'Europe/Moscow', dateStyle: 'short', timeStyle: 'short',
    }).format(new Date(draft.createdAt));
    return [
      (demo ? 'ДЕМО · Ателье мебели' : 'Ателье мебели'), 'Ниша: ' + values[0], 'Стол: ' + values[1],
      'Место для стула: ' + values[2], 'Модель: ' + values[3],
      'Материал: ' + material, 'Время отправки: ' + when + ' МСК',
      'Комментарий: ' + (payload.comment || '—'), 'Пожелания: ' + (payload.wishes || '—'),
    ].join(' · ');
  }

  function showForm() {
    if (!fields.every(field => field.validity.valid)) return;
    selection = config();
    draft = readDraft();
    form.reset();
    for (const key of contactKeys) form.elements[key].value = draft.contact?.[key] || '';
    const material = form.elements.material;
    material.readOnly = selection.model === 'catalog';
    if (material.readOnly) material.value = 'ЛДСП, цвет орех';
    get('lead-dimensions').replaceChildren(...summary(selection).map((value, i) => {
      const row = document.createElement('div');
      const name = document.createElement('dt');
      const detail = document.createElement('dd');
      name.textContent = labels[i];
      detail.textContent = value;
      row.append(name, detail);
      return row;
    }));
    send.hidden = false;
    ownerLink.hidden = true;
    inputError = false;
    status('');
    dialog.showModal();
    (demo ? send : get('lead-name')).focus();
  }
  open.hidden = !configured;
  get('lead-demo-info').hidden = !demo;
  get('lead-real-fields').hidden = demo;
  contactKeys.forEach(key => { form.elements[key].disabled = demo; });
  if (demo) {
    open.textContent = send.textContent = 'Отправить тестовую заявку';
    get('lead-title').textContent = 'Тестовая заявка на стол';
  }
  open.addEventListener('click', showForm);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
  form.addEventListener('input', () => {
    if (inputError) {
      inputError = false;
      status('');
    }
    if (demo) return;
    draft.contact = Object.fromEntries(contactKeys.map(key => [key, form.elements[key].value]));
    saveDraft();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !configured || !selection || !form.reportValidity()) return;
    const contact = demo ? {
      name: 'ДЕМО · Ателье мебели', phone: '+70000000000',
      material: selection.model === 'catalog' ? 'ЛДСП, цвет орех' : 'Подобрать с мастером',
      comment: 'Тестовый эскиз стола для ниши.', wishes: 'Отверстие под кабель (пример).',
    } : Object.fromEntries(contactKeys.map(key => [key, form.elements[key].value.trim()]));
    const digits = contact.phone.replace(/\D/g, '');
    if (contact.name.length < 2 || !/^\+?[\d\s().-]+$/.test(contact.phone) || !/^(?:[78]?\d{10})$/.test(digits)) {
      inputError = true;
      status('Проверьте имя и телефон. Укажите российский номер из 10 или 11 цифр.', true);
      get(contact.name.length >= 2 ? 'lead-phone' : 'lead-name').focus();
      return;
    }
    const payload = { ...selection, ...contact, website: form.elements.website.value };
    const signature = JSON.stringify(payload);
    if (!demo && lastAccepted === signature) {
      status('Эта заявка уже принята.');
      return;
    }
    if (draft.signature !== signature) {
      draft = { id: crypto.randomUUID(), signature, contact, createdAt: Date.now() };
      saveDraft();
    }

    busy = true;
    send.disabled = close.disabled = true;
    contactKeys.forEach(key => { form.elements[key].disabled = true; });
    send.textContent = 'Отправляем…';
    status(demo ? 'Передаём эскиз в демо-кабинет.' : 'Передаём эскиз в ателье.');
    form.setAttribute('aria-busy', 'true');
    try {
      const comment = buildComment(payload);
      if (comment.length > 500) {
        status('Сократите комментарий или пожелания, чтобы они целиком поместились в заявку.', true);
        return;
      }
      if (!draft.slot) {
        draft.slot = await findSlot();
        saveDraft();
      }
      if (!draft.slot) {
        status('Приём заявок временно недоступен. Черновик сохранён. Попробуйте позже или позвоните в ателье.', true);
        return;
      }
      const { response, data } = await bookingFetch('/functions/v1/create-booking', {
        slug: booking.slug, service_id: booking.service, starts_at: draft.slot,
        car_class: 'sedan', name: payload.name, phone: '+7' + digits.slice(-10),
        car: booking.vehicle || '', comment, idempotency_key: draft.id, website: payload.website,
      });
      if (response.ok && data.ok === true && typeof data.booking_id === 'string') {
        form.reset();
        if (!demo) draft = {};
        saveDraft();
        send.hidden = true;
        lastAccepted = signature;
        if (demo) {
          const cabinet = new URL(booking.owner);
          cabinet.searchParams.set('booking', data.booking_id);
          ownerLink.href = cabinet.href;
          ownerLink.hidden = false;
          status('Тестовая заявка принята.');
        } else {
          status('Заявка отправлена в «Ателье мебели».');
        }
        close.focus();
      } else if (data.error === 'slot_taken') {
        draft.slot = '';
        saveDraft();
        status('Место в очереди только что заняли. Нажмите ещё раз, чтобы отправить сохранённую заявку.', true);
      } else if (response.status === 429) {
        status('Слишком много попыток. Попробуйте позже. Черновик остался в этой вкладке.', true);
      } else {
        status('Система не подтвердила приём. Введённые данные сохранены. Попробуйте ещё раз.', true);
      }
    } catch {
      status('Не удалось связаться с сервером. Проверьте интернет и повторите попытку. Данные сохранены.', true);
    } finally {
      busy = false;
      send.disabled = close.disabled = false;
      contactKeys.forEach(key => { form.elements[key].disabled = demo; });
      if (send.textContent === 'Отправляем…') send.textContent = demo ? 'Отправить тестовую заявку' : 'Отправить заявку';
      form.removeAttribute('aria-busy');
    }
  });

  get('download').addEventListener('click', () => {
    if (!fields.every(field => field.validity.valid)) return;
    const lines = summary(config()).map((value, i) => labels[i] + ': ' + value);
    lines.push('По ширине: ' + get('by-width').textContent, 'По глубине: ' + get('by-depth').textContent);
    const href = URL.createObjectURL(new Blob(['Ателье мебели. Эскиз стола\n' + lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = href;
    link.download = 'atele-stol-eskiz.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  });
}
