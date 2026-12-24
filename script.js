/* ---------- Page switching (in-memory; no history API so it runs in sandboxed previews) ---------- */
const PAGES = ['home','complex','sports','vegetables','realty','contact'];
const navButtons = document.querySelectorAll('#mainNav button');
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

function showPage(name){
  if (!PAGES.includes(name)) name = 'home';
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + name));
  navButtons.forEach(b => b.classList.toggle('active', b.dataset.page === name));
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  try { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); } catch (e) {}
  requestAnimationFrame(observeReveals);
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-page]');
  if (t) { e.preventDefault(); showPage(t.dataset.page); }
});

menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});

/* ---------- Reveal on scroll ---------- */
const io = ('IntersectionObserver' in window) ? new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: .1 }) : null;
function observeReveals(){
  document.querySelectorAll('.page.active .reveal:not(.in)').forEach(el => {
    if (io) io.observe(el); else el.classList.add('in');
  });
}
observeReveals();

/* ---------- Realty filter ---------- */
document.querySelectorAll('#realtyFilter button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#realtyFilter button').forEach(b => b.classList.toggle('active', b === btn));
    const type = btn.dataset.type;
    document.querySelectorAll('#realtyList .item').forEach(it => {
      it.style.display = (type === 'all' || it.dataset.type === type) ? '' : 'none';
    });
  });
});

/* ---------- Complex filter (visual) ---------- */
document.querySelectorAll('#page-complex .filter button').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
  });
});

/* ---------- Form feedback ---------- */
document.querySelectorAll('[data-submit]').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    const box = btn.closest('[data-form], .notify');
    if (!box) return;
    box.innerHTML = '<div class="thanks"><div class="check">✓</div><h3>Thank you</h3><p style="margin:0 auto">Your enquiry is in. Our team will reach out shortly.</p></div>';
  });
});
/* ---------- Unit cards on Complex page -> enquiry with details ---------- */
document.querySelectorAll('#page-complex .item').forEach(item => {
  item.classList.add('clickable');
  item.setAttribute('role', 'button');
  item.setAttribute('tabindex', '0');
  const openEnquiry = () => {
    const name = (item.querySelector('strong') || {}).textContent || '';
    const meta = (item.querySelector('.meta') || {}).textContent || '';
    const status = (item.querySelector('.tag') || {}).textContent || '';
    const details = [name, meta, status ? 'Status: ' + status : ''].filter(Boolean).join(' | ');
    const msg = 'I would like to enquire about this unit.\n\nUnit: ' + name +
      '\nDetails: ' + meta +
      (status ? '\nStatus: ' + status : '') +
      '\n\nPlease share availability, rent and lease terms.';
    showPage('contact');
    const sel = document.getElementById('contactDivision');
    const ta = document.getElementById('contactMessage');
    if (sel) sel.value = 'KMS Complex';
    if (ta) ta.value = msg;
    const enq = document.getElementById('contactMessage');
    if (enq) enq.focus({ preventScroll: true });
  };
  item.addEventListener('click', openEnquiry);
  item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnquiry(); } });
});
