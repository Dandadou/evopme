(() => {
  const form = document.getElementById('quoteForm');
  const service = form?.querySelector('[name="service"]');
  if (!form || !service) return;

  const groups = form.querySelectorAll('.dynamic-fields');
  const textileNote = form.querySelector('[data-textile-note]');
  const files = form.querySelector('#files');
  const fileList = form.querySelector('#fileList');

  function updateService() {
    groups.forEach(group => {
      group.classList.toggle('active', group.id === `fields-${service.value}`);
    });
    if (textileNote) {
      const isTextile = service.value === 'vetements' || service.value === 'textile';
      textileNote.hidden = !isTextile;
      if (isTextile) service.setAttribute('aria-describedby', textileNote.id);
      else service.removeAttribute('aria-describedby');
    }
  }

  function updateFiles() {
    if (!files || !fileList) return;
    fileList.textContent = [...files.files].map(file => `• ${file.name}`).join('\n');
    fileList.style.whiteSpace = 'pre-line';
  }

  const requestedService = new URLSearchParams(window.location.search).get('service');
  const allowedServices = new Set([...service.options]
    .filter(option => option.value && !option.disabled)
    .map(option => option.value));
  if (allowedServices.has(requestedService)) service.value = requestedService;

  service.addEventListener('change', updateService);
  files?.addEventListener('change', updateFiles);
  form.addEventListener('reset', () => {
    // Les valeurs des champs sont réinitialisées après l'événement reset.
    queueMicrotask(() => {
      updateService();
      updateFiles();
    });
  });

  updateService();
  updateFiles();
})();
