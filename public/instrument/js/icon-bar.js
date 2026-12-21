/* Marks the icon for the page you are on, so screen readers hear
   "current page" and CSS can show it as pressed. */
export function markCurrentPage() {
  const page = document.body.dataset.page;
  document.querySelectorAll('.icon-bar [data-page]').forEach((a) => {
    if (a.dataset.page === page) a.setAttribute('aria-current', 'page');
  });
}
