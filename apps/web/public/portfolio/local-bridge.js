if (new URLSearchParams(location.search).get('local') === '1'
  && ['localhost', '127.0.0.1'].includes(location.hostname)) {
  const link = document.getElementById('local-link');
  link.href = '/app';
  link.target = '_top';
  link.textContent = 'Open local workspace ↗';
}
