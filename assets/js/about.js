document.querySelectorAll('.tesla-dropdown').forEach((dd) => {
  const menu = dd.querySelector('.dropdown-menu');
  const toggle = dd.querySelector('[data-bs-toggle="dropdown"], #productsMenu');
  dd.addEventListener('mouseenter', () => {
    if (window.innerWidth >= 992) {
      menu?.classList.add('show');
      toggle?.setAttribute('aria-expanded', 'true');
    }
  });
  dd.addEventListener('mouseleave', () => {
    if (window.innerWidth >= 992) {
      menu?.classList.remove('show');
      toggle?.setAttribute('aria-expanded', 'false');
    }
  });
});
