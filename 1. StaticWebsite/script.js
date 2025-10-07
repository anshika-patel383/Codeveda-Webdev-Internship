// script.js - updated with safe Menu link behavior

/* Data */
const menuData = [
  {id:1,title:'Classic Espresso',desc:'Rich, bold espresso shot — smooth crema',tag:'espresso',price:'₹120'},
  {id:2,title:'Cappuccino',desc:'Espresso with steamed milk and foam',tag:'espresso',price:'₹160'},
  {id:3,title:'Vanilla Cold Brew',desc:'Slow-brewed, subtly sweet',tag:'cold',price:'₹180'},
  {id:4,title:'Hazelnut Latte',desc:'Creamy latte with hazelnut syrup',tag:'special',price:'₹190'},
  {id:5,title:'Iced Americano',desc:'Crisp, chilled espresso & water',tag:'cold',price:'₹140'},
  {id:6,title:'House Special Mocha',desc:'Chocolate, espresso, and steamed milk',tag:'special',price:'₹200'}
];

const testimonials = [
  {text:"Absolute favorite spot — the cappuccino is perfection.", who:"Riya P."},
  {text:"Cozy vibe, great Wi-Fi, and even better coffee.", who:"Arjun K."},
  {text:"Ordered beans online — amazing quality and fast delivery.", who:"Meera S."}
];

/* Populate menu preview on index (menuGrid) */
function populateMenuGrid(){
  const grid = document.getElementById('menuGrid');
  if(!grid) return;
  grid.innerHTML = menuData.map(i=>`
    <div class="menu-item">
      <h4>${i.title} — <small class="muted">${i.price}</small></h4>
      <p>${i.desc}</p>
    </div>
  `).join('');
}

/* Populate menu page list (menuList) */
function populateMenuList(){
  const list = document.getElementById('menuList');
  if(!list) return;
  list.innerHTML = menuData.map(i=>`
    <div class="menu-item" data-tag="${i.tag}">
      <h4>${i.title} <span class="muted">• ${i.tag}</span></h4>
      <p>${i.desc}</p>
    </div>
  `).join('');
}

/* Testimonials */
function populateTestimonials(){
  const wrap = document.getElementById('testimonialSlider');
  if(!wrap) return;
  wrap.innerHTML = testimonials.map(t=>`
    <div class="testimonial">
      <p>“${t.text}”</p>
      <div class="who">— ${t.who}</div>
    </div>
  `).join('');

  const slides = wrap.querySelectorAll('.testimonial');
  if(!slides.length) return;
  slides.forEach((s,i)=> s.style.transform = `translateX(${i*100}%)`);
  let idx = 0;
  setInterval(()=>{
    idx = (idx+1) % slides.length;
    slides.forEach((s,i)=> s.style.transform = `translateX(${100*(i-idx)}%)`);
  }, 4200);
}

/* set current year */
function setYears(){
  const y = new Date().getFullYear();
  if(document.getElementById('year')) document.getElementById('year').textContent = y;
  if(document.getElementById('year2')) document.getElementById('year2').textContent = y;
}

/* nav toggles for mobile */
function setupNavToggles(){
  const toggles = document.querySelectorAll('.nav-toggle');
  toggles.forEach(t=>{
    t.addEventListener('click', ()=>{
      const header = t.closest('.header-inner') || document;
      const nav = header.querySelector('.nav') || document.querySelector('.nav');
      if(!nav) return;
      nav.style.display = (getComputedStyle(nav).display === 'flex') ? 'none' : 'flex';
    });
  });
}

/* chips filter for menu page */
function setupChips(){
  const chips = document.querySelectorAll('.chip');
  if(!chips.length) return;
  chips.forEach(ch=>{
    ch.addEventListener('click', ()=>{
      chips.forEach(c=>c.classList.remove('active'));
      ch.classList.add('active');
      const filter = ch.dataset.filter;
      const list = document.getElementById('menuList');
      if(!list) return;
      const filtered = filter === 'all' ? menuData : menuData.filter(m=>m.tag===filter);
      list.innerHTML = filtered.map(i=>`
        <div class="menu-item">
          <h4>${i.title} <span class="muted">• ${i.tag}</span></h4>
          <p>${i.desc}</p>
        </div>
      `).join('');
      list.scrollIntoView({behavior:'smooth', block:'start'});
    });
  });
}

/* contact form UI */
function setupContactForm(){
  const form = document.getElementById('contactForm');
  if(!form) return;
  const msg = document.getElementById('formMsg');
  const send = document.getElementById('sendBtn');
  send.addEventListener('click', ()=>{
    send.disabled = true;
    send.textContent = 'Sending...';
    msg.textContent = '';
    setTimeout(()=>{
      send.disabled = false;
      send.textContent = 'Send message';
      msg.textContent = "Thanks! We'll get back to you soon.";
    }, 900);
  });
}

/* FAQ accordion */
function setupFaqs(){
  const qs = document.querySelectorAll('.faq-item .q');
  qs.forEach(q=>{
    q.addEventListener('click', ()=>{
      const parent = q.parentElement;
      const ans = parent.querySelector('.a');
      const open = ans.style.display === 'block';
      document.querySelectorAll('.faq-item .a').forEach(a=> a.style.display = 'none');
      if(!open) ans.style.display = 'block';
    });
  });
}

/* Reveal on scroll */
function setupReveal(){
  const items = document.querySelectorAll('.reveal, .reveal-section');
  if(!items.length) return;
  const obs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add('revealed');
        if(e.target.classList.contains('reveal-section')){
          e.target.querySelectorAll('.reveal').forEach((el, i)=> {
            setTimeout(()=> el.classList.add('revealed'), i*90);
          });
        }
      }
    });
  }, {threshold:0.12});
  items.forEach(i=>obs.observe(i));
}

/* Smooth internal links that use class .scroll-link (with sticky header offset) */
function setupSmoothLinks(){
  const links = document.querySelectorAll('.scroll-link');
  links.forEach(a=>{
    a.addEventListener('click', e=>{
      e.preventDefault();
      const href = a.getAttribute('href');
      const el = document.querySelector(href);
      if(!el) return;
      const headerOffset = document.querySelector('.site-header').offsetHeight || 64;
      const rect = el.getBoundingClientRect().top + window.scrollY - headerOffset - 12;
      window.scrollTo({top: rect, behavior:'smooth'});
    });
  });
}

/* Safer Menu link behavior:
   - Only intercept if the anchor's href actually points to menu.html or #menu.
   - If on index page and #menu exists, smooth-scroll to it.
   - Otherwise allow default navigation (so other pages still go to menu.html).
*/
function setupMenuLinkBehavior(){
  const menuLinks = document.querySelectorAll('.menu-link');
  if(!menuLinks.length) return;
  menuLinks.forEach(link=>{
    link.addEventListener('click', function(e){
      const href = (link.getAttribute('href') || '').trim();
      if(!href) return;
      const isMenuHref = href.endsWith('menu.html') || href === '#menu' || href.endsWith('/menu.html');
      if(!isMenuHref) return; // don't intercept links that aren't actually menu links

      // check current page
      const path = window.location.pathname.split('/').pop() || 'index.html';
      const onIndex = (path === '' || path === 'index.html' || path === '/');

      if(onIndex){
        const target = document.getElementById('menu');
        if(target){
          e.preventDefault();
          const headerOffset = (document.querySelector('.site-header')?.offsetHeight) || 64;
          const rect = target.getBoundingClientRect().top + window.scrollY - headerOffset - 12;
          window.scrollTo({top: rect, behavior:'smooth'});
        }
      }
      // otherwise allow default navigation to menu.html
    });
  });
}

/* back-to-top */
function setupToTop(){
  const btn = document.getElementById('toTop');
  if(!btn) return;
  window.addEventListener('scroll', ()=>{
    if(window.scrollY > 600) btn.style.display = 'block'; else btn.style.display = 'none';
  });
  btn.addEventListener('click', ()=> window.scrollTo({top:0, behavior:'smooth'}));
}

/* newsletter */
function setupNewsletter(){
  const n = document.getElementById('newsletter');
  if(!n) return;
  n.addEventListener('submit', e=>{
    e.preventDefault();
    const input = document.getElementById('nn');
    if(!input) return;
    input.value = '';
    alert('Thanks for subscribing!');
  });
}

/* Initialize all */
document.addEventListener('DOMContentLoaded', ()=>{
  populateMenuGrid();
  populateMenuList();
  populateTestimonials();
  setYears();
  setupNavToggles();
  setupChips();
  setupContactForm();
  setupFaqs();
  setupReveal();
  setupSmoothLinks();
  setupToTop();
  setupNewsletter();
  setupMenuLinkBehavior();
});
