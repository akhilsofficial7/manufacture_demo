// Mega menu hover
document.querySelectorAll('.tesla-dropdown').forEach((dd) => {
  const toggle = dd.querySelector('.dropdown-toggle');
  const instance = bootstrap.Dropdown.getOrCreateInstance(toggle);
  dd.addEventListener('mouseenter', () => {
    if (window.innerWidth >= 992) instance.show();
  });
  dd.addEventListener('mouseleave', () => {
    if (window.innerWidth >= 992) instance.hide();
  });
});
