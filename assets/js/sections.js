/** Load section fragments before initializing page interactions. */
(async function () {
  'use strict';

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Unable to load ${src}`));
      document.body.appendChild(script);
    });
  }

  await Promise.all(Array.from(document.querySelectorAll('[data-section-src]'), async (placeholder) => {
    const src = placeholder.dataset.sectionSrc;
    try {
      const response = await fetch(src);
      if (!response.ok) throw new Error(`${response.status} ${src}`);
      const template = document.createElement('template');
      template.innerHTML = await response.text();
      const section = template.content.querySelector('section');
      if (!section) throw new Error(`Missing section in ${src}`);
      placeholder.replaceWith(section);
    } catch (error) {
      console.error('Section loading failed:', error);
      const message = document.createElement('p');
      message.setAttribute('role', 'alert');
      message.textContent = location.protocol === 'file:'
        ? 'Please open this page through a local web server to load its sections.'
        : 'This section could not be loaded. Please refresh the page to try again.';
      placeholder.replaceChildren(message);
    }
  }));

  try {
    await loadScript('assets/vendor/php-email-form/validate.js');
    await loadScript('assets/js/main.js');
  } catch (error) {
    console.error('Page initialization failed:', error);
  } finally {
    document.querySelector('#preloader')?.remove();
  }
})();
