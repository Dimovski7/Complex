/* ===================================================================
   GASTRO COMPLEX — SHARED APPLICATION SCRIPT
   Loaded on every page. Each render function checks whether its
   target container exists on the current page before doing any work,
   so one file can safely serve all six pages without duplication.
=================================================================== */
(function(){
  "use strict";

  /* ---------------- LANGUAGE STATE ---------------- */
  let lang = localStorage.getItem('gc-lang') || 'mk';

  function t(mk, en){ return lang === 'mk' ? mk : en; }

  function applyLang(){
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-mk]').forEach(el=>{
      const val = lang === 'mk' ? el.dataset.mk : el.dataset.en;
      if(val === undefined) return;
      if(val.indexOf('<em>') !== -1 || val.indexOf('<br') !== -1) el.innerHTML = val;
      else el.textContent = val;
    });
    document.querySelectorAll('[data-mk-placeholder]').forEach(el=>{
      el.placeholder = lang === 'mk' ? el.dataset.mkPlaceholder : el.dataset.enPlaceholder;
    });
    document.querySelectorAll('.lang-switch button').forEach(b=>{
      b.classList.toggle('active', b.dataset.lang === lang);
    });
    renderAll();
  }

  function setLang(l){
    lang = l;
    localStorage.setItem('gc-lang', l);
    applyLang();
  }

  function initLangSwitch(){
    document.querySelectorAll('.lang-switch button').forEach(btn=>{
      btn.addEventListener('click', ()=> setLang(btn.dataset.lang));
    });
  }

  /* ---------------- HEADER / NAV ---------------- */
  function initHeader(){
    const header = document.querySelector('.site-header');
    if(!header) return;
    const onScroll = ()=> header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive:true});
  }

  function setActiveNav(){
    const path = (location.pathname.split('/').pop() || 'index.html');
    document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(a=>{
      const href = a.getAttribute('href');
      if(!href) return;
      const page = href.split('#')[0] || 'index.html';
      a.classList.toggle('active', page === path || (page === 'index.html' && path === ''));
    });
  }

  function initMobileNav(){
    const toggle = document.querySelector('.nav-toggle');
    const panel = document.querySelector('.mobile-nav');
    if(!toggle || !panel) return;
    const close = ()=>{ toggle.classList.remove('is-open'); panel.classList.remove('is-open'); document.body.style.overflow=''; toggle.setAttribute('aria-expanded','false'); };
    const open = ()=>{ toggle.classList.add('is-open'); panel.classList.add('is-open'); document.body.style.overflow='hidden'; toggle.setAttribute('aria-expanded','true'); };
    toggle.addEventListener('click', ()=> toggle.classList.contains('is-open') ? close() : open());
    panel.querySelectorAll('a').forEach(a=> a.addEventListener('click', close));
    window.addEventListener('keydown', e=>{ if(e.key === 'Escape') close(); });
  }

  /* ---------------- SCROLL REVEAL ---------------- */
  function initReveal(){
    const items = document.querySelectorAll('.reveal');
    if(!items.length) return;
    if(!('IntersectionObserver' in window)){ items.forEach(i=>i.classList.add('in-view')); return; }
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in-view'); io.unobserve(e.target); } });
    }, {threshold:.12});
    items.forEach(i=> io.observe(i));
  }

  /* ---------------- COOKIE BANNER ---------------- */
  function initCookieBanner(){
    const banner = document.getElementById('cookieBanner');
    if(!banner) return;
    if(localStorage.getItem('gc-cookies-ack')){ return; }
    setTimeout(()=> banner.classList.add('show'), 1000);
    banner.querySelectorAll('[data-cookie-action]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        localStorage.setItem('gc-cookies-ack','1');
        banner.classList.remove('show');
      });
    });
  }

  /* ---------------- FAQ ACCORDION ---------------- */
  function bindFaqAccordion(container){
    container.querySelectorAll('.faq-item').forEach(item=>{
      const q = item.querySelector('.faq-q');
      q.addEventListener('click', ()=>{
        const wasOpen = item.classList.contains('is-open');
        container.querySelectorAll('.faq-item').forEach(i=>{
          i.classList.remove('is-open');
          i.querySelector('.faq-a').style.maxHeight = null;
          i.querySelector('.faq-q').setAttribute('aria-expanded','false');
        });
        if(!wasOpen){
          item.classList.add('is-open');
          const a = item.querySelector('.faq-a');
          a.style.maxHeight = a.scrollHeight + 'px';
          q.setAttribute('aria-expanded','true');
        }
      });
    });
  }

  /* ---------------- NUTRITION POPOVER ---------------- */
  const overlay = (()=>{
    let el = document.getElementById('nutriOverlay');
    return el;
  })();

  function closeNutrition(){
    document.querySelectorAll('.nutri-pop').forEach(p=> p.classList.remove('show'));
    if(overlay) overlay.classList.remove('show');
    setTimeout(()=> document.querySelectorAll('.nutri-pop').forEach(p=> p.remove()), 180);
  }

  function openNutrition(btn, dish){
    document.querySelectorAll('.nutri-pop').forEach(p=> p.remove());
    const pop = document.createElement('div');
    pop.className = 'nutri-pop';
    pop.setAttribute('role','dialog');
    pop.setAttribute('aria-label', t('Прехранбена вредност','Nutrition information'));
    pop.innerHTML = `
      <button class="nutri-close" aria-label="${t('Затвори','Close')}">&times;</button>
      <div class="nutri-pop-head">${t('Прехранбена вредност','Nutritional value')}</div>
      <div class="nutri-row"><span>${t('Калории','Calories')}</span><b>${dish.kcal} kcal</b></div>
      <div class="nutri-row"><span>${t('Протеини','Protein')}</span><b>${dish.protein} g</b></div>
      <div class="nutri-row"><span>${t('Јаглехидрати','Carbs')}</span><b>${dish.carbs} g</b></div>
      <div class="nutri-row"><span>${t('Масти','Fat')}</span><b>${dish.fat} g</b></div>
      <div class="nutri-allergen">${t('Алергени','Allergens')}: ${t(dish.all_mk, dish.all_en)}</div>
    `;
    document.body.appendChild(pop);
    const rect = btn.getBoundingClientRect();
    let top = rect.bottom + 10;
    let left = rect.left;
    if(left + 260 > window.innerWidth - 16) left = window.innerWidth - 276;
    if(top + 220 > window.innerHeight) top = rect.top - 210;
    if(top < 8) top = 8;
    pop.style.top = top + 'px';
    pop.style.left = left + 'px';
    if(overlay) overlay.classList.add('show');
    requestAnimationFrame(()=> pop.classList.add('show'));
    pop.querySelector('.nutri-close').addEventListener('click', closeNutrition);
  }

  if(overlay) overlay.addEventListener('click', closeNutrition);
  window.addEventListener('keydown', e=>{ if(e.key === 'Escape') closeNutrition(); });

  /* ---------------- FORMS ---------------- */
  function initForms(){
    document.querySelectorAll('form[data-toast]').forEach(form=>{
      form.addEventListener('submit', function(e){
        e.preventDefault();
        const toast = document.getElementById(form.dataset.toast);
        if(toast){
          toast.style.display = 'block';
          toast.textContent = t(toast.dataset.mk, toast.dataset.en);
        }
        form.reset();
      });
    });
  }

  /* ---------------- DATA ---------------- */
  const DATA = {
    services: [
      {mk:"Ресторан", en:"Restaurant", icon:"🍽️", dmk:"Вкусна кујна за секој вкус, секој ден.", den:"Delicious cooking for every taste, every day."},
      {mk:"Кафе бар", en:"Café bar", icon:"☕", dmk:"Опуштена атмосфера за средби и работа.", den:"A relaxed atmosphere for meetings and work."},
      {mk:"Летна тераса", en:"Summer terrace", icon:"🌿", dmk:"Уживајте на отворено, под ѕвездите.", den:"Enjoy the outdoors, under the stars."},
      {mk:"Свадбена сала", en:"Wedding hall", icon:"💍", dmk:"Елегантен простор за вашето големо „да“.", den:"An elegant space for your big yes."},
      {mk:"Кетеринг", en:"Catering", icon:"🚚", dmk:"Нашиот вкус, испорачан онаму каде сте.", den:"Our taste, delivered wherever you are."},
      {mk:"Достава", en:"Delivery", icon:"📦", dmk:"Брзо и топло, право до вашата врата.", den:"Fast and warm, straight to your door."},
      {mk:"Прослави", en:"Celebrations", icon:"🎉", dmk:"Родендени, крштевки и семејни средби.", den:"Birthdays, christenings and family gatherings."},
      {mk:"Настани", en:"Corporate events", icon:"🏢", dmk:"Фирмени настани скроени по мерка.", den:"Corporate events tailored to your needs."},
    ],
    events: [
      {mk:"Свадби", en:"Weddings"},{mk:"Веридби", en:"Engagements"},{mk:"Матури", en:"Proms"},
      {mk:"Родендени", en:"Birthdays"},{mk:"Крштевки", en:"Christenings"},{mk:"Фирмени прослави", en:"Corporate events"},
    ],
    spaces: [
      {mk:"Ресторан", en:"Restaurant", cap:120, img:"https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80", dmk:"Главна трпезарија со топла атмосфера.", den:"Main dining room with a warm atmosphere."},
      {mk:"Летна тераса", en:"Summer terrace", cap:80, img:"https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=700&q=80", dmk:"На отворено, со поглед кон градината.", den:"Outdoors, with a garden view."},
      {mk:"Свадбена сала", en:"Wedding hall", cap:250, img:"https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=700&q=80", dmk:"Елегантен простор за големи прослави.", den:"An elegant space for grand celebrations."},
      {mk:"ВИП сала", en:"VIP room", cap:30, img:"https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=700&q=80", dmk:"Приватност за помали, интимни настани.", den:"Privacy for smaller, intimate occasions."},
    ],
    menu: [
      {cat:"appetizers", name_mk:"Капрезе салата", name_en:"Caprese salad", d_mk:"Моцарела, домат, босилек, маслиново масло", d_en:"Mozzarella, tomato, basil, olive oil", price:"250 ден", kcal:320, protein:14, carbs:12, fat:24, all_mk:"Млеко", all_en:"Milk"},
      {cat:"appetizers", name_mk:"Пилешки крилца", name_en:"Chicken wings", d_mk:"Мариновани, скара сос, целер", d_en:"Marinated, BBQ sauce, celery", price:"280 ден", kcal:410, protein:28, carbs:9, fat:29, all_mk:"—", all_en:"—"},
      {cat:"mains", name_mk:"Талијателе Алфредо", name_en:"Tagliatelle Alfredo", d_mk:"Паста со пилешко, павлака, пармезан", d_en:"Pasta with chicken, cream, parmesan", price:"420 ден", kcal:680, protein:32, carbs:58, fat:34, all_mk:"Глутен, млеко", all_en:"Gluten, milk"},
      {cat:"mains", name_mk:"Пилешки стек", name_en:"Chicken steak", d_mk:"Со зеленчук и ориз по избор", d_en:"With vegetables and choice of rice", price:"550 ден", kcal:590, protein:46, carbs:38, fat:22, all_mk:"—", all_en:"—"},
      {cat:"grill", name_mk:"Мешано месо", name_en:"Mixed grill", d_mk:"Свинско, пилешко, кебапи, кајмак", d_en:"Pork, chicken, kebabs, kaymak", price:"620 ден", kcal:860, protein:58, carbs:8, fat:64, all_mk:"Млеко", all_en:"Milk"},
      {cat:"grill", name_mk:"Телешки ребра", name_en:"Beef ribs", d_mk:"Бавно печени, димен сос", d_en:"Slow-roasted, smoky glaze", price:"690 ден", kcal:780, protein:52, carbs:14, fat:56, all_mk:"—", all_en:"—"},
      {cat:"desserts", name_mk:"Чоколаден суфле", name_en:"Chocolate soufflé", d_mk:"Со сладолед и ореви", d_en:"With ice cream and walnuts", price:"250 ден", kcal:520, protein:8, carbs:54, fat:30, all_mk:"Глутен, јајца, млеко, ореви", all_en:"Gluten, eggs, milk, nuts"},
      {cat:"desserts", name_mk:"Тирамису", name_en:"Tiramisu", d_mk:"Домашно, со espresso", d_en:"Homemade, with espresso", price:"230 ден", kcal:410, protein:6, carbs:38, fat:24, all_mk:"Глутен, јајца, млеко", all_en:"Gluten, eggs, milk"},
    ],
    menuCats: [
      {id:'all', mk:'Сите', en:'All'},
      {id:'appetizers', mk:'Предјадења', en:'Appetizers'},
      {id:'mains', mk:'Главни јадења', en:'Main dishes'},
      {id:'grill', mk:'Скара', en:'Grill'},
      {id:'desserts', mk:'Десерти', en:'Desserts'},
    ],
    offers: [
      {mk:"Викенд мени", en:"Weekend menu", price:"990 ден", dmk:"Три јадења за уик-енд со семејството.", den:"Three courses for a weekend with family.", img:"https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?auto=format&fit=crop&w=600&q=80"},
      {mk:"Бизнис ручек", en:"Business lunch", price:"390 ден", dmk:"Брз и вкусен ручек во текот на неделата.", den:"A quick, tasty lunch during the work week.", img:"https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=600&q=80"},
      {mk:"Романтична вечера", en:"Romantic dinner", price:"2.490 ден", dmk:"Вечера за двајца, со поглед и свеќи.", den:"Dinner for two, with a view and candlelight.", img:"https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80"},
    ],
    team: [
      {mk:"Марко П.", en:"Marko P.", rmk:"Главен готвач", ren:"Head chef", img:"https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=400&q=80"},
      {mk:"Ивана Т.", en:"Ivana T.", rmk:"Менаџер", ren:"Manager", img:"https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80"},
      {mk:"Александар К.", en:"Aleksandar K.", rmk:"Шеф на сала", ren:"Floor manager", img:"https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=400&q=80"},
      {mk:"Елена М.", en:"Elena M.", rmk:"Кетеринг менаџер", ren:"Catering lead", img:"https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80"},
    ],
    reviews: [
      {mk:"Прекрасен амбиент, одлична кујна и љубезен персонал. Се враќаме сигурно!", en:"Beautiful ambience, excellent food and friendly staff. We'll definitely be back!", name:"Марија С.", img:"https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80"},
      {mk:"Најдобро место за прослави! Внимателна организација и врвна услуга.", en:"The best place for celebrations! Careful organisation and top-tier service.", name:"Игор Ј.", img:"https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=100&q=80"},
      {mk:"Храната е фантастична, ги препорачувам сите главни јадења!", en:"The food is fantastic, I recommend all the main dishes!", name:"Ана К.", img:"https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=100&q=80"},
    ],
    gallery: [
      {cat:"food", img:"https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?auto=format&fit=crop&w=700&q=80", alt_mk:"Главно јадење", alt_en:"Main course"},
      {cat:"interior", img:"https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=700&q=80", alt_mk:"Ентериер на ресторан", alt_en:"Restaurant interior"},
      {cat:"exterior", img:"https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=700&q=80", alt_mk:"Летна тераса", alt_en:"Summer terrace"},
      {cat:"events", img:"https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=700&q=80", alt_mk:"Свадбена сала украсена", alt_en:"Decorated wedding hall"},
      {cat:"food", img:"https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=80", alt_mk:"Специјалитет од кујна", alt_en:"Kitchen specialty"},
      {cat:"interior", img:"https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=700&q=80", alt_mk:"Кафе бар", alt_en:"Café bar"},
      {cat:"exterior", img:"https://images.unsplash.com/photo-1587574293340-e0011c4e8ecf?auto=format&fit=crop&w=700&q=80", alt_mk:"Двор на комплексот", alt_en:"Complex grounds"},
      {cat:"events", img:"https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80", alt_mk:"Свадбена сала со полилеј", alt_en:"Wedding hall with chandelier"},
    ],
    faq: [
      {q_mk:"Дали примате резервации?", q_en:"Do you accept reservations?", a_mk:"Да, преку формата на сајтот или на телефон +389 70 123 456.", a_en:"Yes, through the form on this site or by calling +389 70 123 456."},
      {q_mk:"Дали имате паркинг?", q_en:"Do you have parking?", a_mk:"Да, обезбедуваме бесплатен приватен паркинг за гости.", a_en:"Yes, we provide free private parking for guests."},
      {q_mk:"Дали може да се плати со картичка?", q_en:"Can I pay by card?", a_mk:"Да, прифаќаме сите поголеми картички и готовина.", a_en:"Yes, we accept all major cards and cash."},
      {q_mk:"Дали дозволувате миленчиња?", q_en:"Are pets allowed?", a_mk:"Миленчињата се добредојдени на нашата летна тераса.", a_en:"Pets are welcome on our summer terrace."},
      {q_mk:"Дали имате детско кадче?", q_en:"Do you have a high chair?", a_mk:"Да, обезбедуваме детски кадчиња на барање.", a_en:"Yes, high chairs are available on request."},
      {q_mk:"Дали гостите на собите имаат пристап до базен и спа?", q_en:"Do room guests get access to the pool and spa?", a_mk:"Да, пристапот до базенот, сауната, спа и теретаната е вклучен за сите гости кои преноќуваат.", a_en:"Yes, access to the pool, sauna, spa and gym is included for all overnight guests."},
      {q_mk:"Која е точна на пријавување и одјавување?", q_en:"What are check-in and check-out times?", a_mk:"Пријавување од 14:00, одјавување до 11:00. Пораниот check-in е возможен по договор.", a_en:"Check-in from 2:00 PM, check-out until 11:00 AM. Early check-in is possible on request."},
    ],
    rooms: [
      {id:"single", mk:"Соло соба", en:"Single room", priceNum:35, beds:1, cap:"1", left:4, dmk:"Компактна и удобна, идеална за деловно патување.", den:"Compact and comfortable, ideal for business travel.", img:"https://images.unsplash.com/photo-1631049035182-249067d7618e?auto=format&fit=crop&w=700&q=80", am_mk:["Wi-Fi","Климатизација","ТВ"], am_en:["Wi-Fi","Air conditioning","TV"]},
      {id:"standard", mk:"Стандардна соба", en:"Standard room", priceNum:49, beds:2, cap:"2", left:6, dmk:"Топла и функционална соба со поглед кон градината.", den:"Warm, functional room with a garden view.", img:"https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=700&q=80", am_mk:["Wi-Fi","Климатизација","ТВ"], am_en:["Wi-Fi","Air conditioning","TV"]},
      {id:"deluxe", mk:"Делукс соба", en:"Deluxe room", priceNum:75, beds:3, cap:"2-3", left:0, dmk:"Простран и модерен дизајн со балкон.", den:"Spacious, modern design with a balcony.", img:"https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=700&q=80", am_mk:["Wi-Fi","Мини бар","Балкон"], am_en:["Wi-Fi","Minibar","Balcony"]},
      {id:"family", mk:"Семејна соба", en:"Family room", priceNum:95, beds:4, cap:"4", left:3, dmk:"Идеална за семејства, со дополнителен простор.", den:"Ideal for families, with extra space.", img:"https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=700&q=80", am_mk:["Wi-Fi","2 спални","Детско креветче"], am_en:["Wi-Fi","2 bedrooms","Baby cot"]},
      {id:"suite", mk:"Извршен апартман", en:"Executive suite", priceNum:140, beds:2, cap:"2", left:2, dmk:"Луксузен апартман со дневна соба и спа бања.", den:"Luxury suite with living room and spa bathroom.", img:"https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=700&q=80", am_mk:["Wi-Fi","Џакузи","Дневна соба"], am_en:["Wi-Fi","Jacuzzi","Living room"]},
    ],
    amenities: [
      {mk:"Базен", en:"Pool", icon:"🏊", dmk:"Отворен базен со лежалки и бар крај базен.", den:"Outdoor pool with sun loungers and a poolside bar.", dayPass:300},
      {mk:"Теретана", en:"Gym", icon:"🏋️", dmk:"Целосно опремена теретана, отворена 24/7.", den:"Fully equipped gym, open 24/7.", dayPass:250},
      {mk:"Спа центар", en:"Spa", icon:"💆", dmk:"Третмани за лице и тело со професионален тим.", den:"Face and body treatments with a professional team.", dayPass:800},
      {mk:"Сауна", en:"Sauna", icon:"♨️", dmk:"Финска сауна и парна бања за целосна релаксација.", den:"Finnish sauna and steam room for full relaxation.", dayPass:400},
    ],
    eventVenues: [
      {id:"terrace", mk:"Летна тераса", en:"Summer terrace", cap:80, priceNum:25000, left:1, img:"https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=700&q=80", dmk:"На отворено, со поглед кон градината.", den:"Outdoors, with a garden view."},
      {id:"weddinghall", mk:"Свадбена сала", en:"Wedding hall", cap:250, priceNum:60000, left:1, img:"https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=700&q=80", dmk:"Елегантен простор за големи прослави.", den:"An elegant space for grand celebrations."},
      {id:"viproom", mk:"ВИП сала", en:"VIP room", cap:30, priceNum:12000, left:1, img:"https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=700&q=80", dmk:"Приватност за помали, интимни настани.", den:"Privacy for smaller, intimate occasions."},
      {id:"poolarea", mk:"Базен (приватен настан)", en:"Pool (private hire)", cap:40, priceNum:30000, left:1, img:"https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=700&q=80", dmk:"Изнајмете го целиот базенски простор за вашето славење.", den:"Hire the entire pool area for your celebration."},
    ],
    cateringPackages: [
      {id:"none", mk:"Без кетеринг", en:"No catering", priceNum:0, dmk:"Само просторот — храната ја носите сами или ја одбирате подоцна.", den:"Space only — you bring your own food or decide later."},
      {id:"basic", mk:"Основен пакет", en:"Basic package", priceNum:500, dmk:"Салата, главно јадење, десерт по гостин.", den:"Salad, main course, dessert per guest."},
      {id:"standard", mk:"Стандарден пакет", en:"Standard package", priceNum:900, dmk:"Предјадење, главно јадење, десерт и пијалак по гостин.", den:"Starter, main course, dessert and a drink per guest."},
      {id:"premium", mk:"Премиум пакет", en:"Premium package", priceNum:1500, dmk:"Целосно мени со скара, риба и неограничени пијалаци.", den:"Full menu with grill, fish and unlimited drinks."},
    ],
  };

  /* ---------------- SEARCH INDEX ---------------- */
  const SEARCH_INDEX = [
    {mk:"Почетна", en:"Home", dmk:"Насловна страница", den:"Landing page", url:"index.html", cat_mk:"Страница", cat_en:"Page"},
    {mk:"За нас", en:"About", dmk:"Нашата приказна, вредности и тим", den:"Our story, values and team", url:"about.html", cat_mk:"Страница", cat_en:"Page"},
    {mk:"Услуги", en:"Services", dmk:"Ресторан, кетеринг, настани, gift cards", den:"Restaurant, catering, events, gift cards", url:"services.html", cat_mk:"Страница", cat_en:"Page"},
    {mk:"Мени", en:"Menu", dmk:"Јадења, цени и прехранбени вредности", den:"Dishes, prices and nutrition facts", url:"menu.html", cat_mk:"Страница", cat_en:"Page"},
    {mk:"Соби", en:"Rooms", dmk:"Хотелски соби, базен, спа, сауна, теретана", den:"Hotel rooms, pool, spa, sauna, gym", url:"rooms.html", cat_mk:"Страница", cat_en:"Page"},
    {mk:"Галерија", en:"Gallery", dmk:"Фотографии од комплексот", den:"Photos of the complex", url:"gallery.html", cat_mk:"Страница", cat_en:"Page"},
    {mk:"Контакт", en:"Contact", dmk:"Адреса, телефон, мапа", den:"Address, phone, map", url:"contact.html", cat_mk:"Страница", cat_en:"Page"},
    {mk:"Резервација на маса", en:"Table reservation", dmk:"Резервирајте маса во ресторанот", den:"Reserve a table at the restaurant", url:"contact.html#reserve", cat_mk:"Резервација", cat_en:"Reservation"},
    {mk:"Базен", en:"Pool", dmk:"Отворен базен со лежалки", den:"Outdoor pool with sun loungers", url:"rooms.html#wellness", cat_mk:"Wellness", cat_en:"Wellness"},
    {mk:"Теретана", en:"Gym", dmk:"Теретана отворена 24/7", den:"Gym open 24/7", url:"rooms.html#wellness", cat_mk:"Wellness", cat_en:"Wellness"},
    {mk:"Спа центар", en:"Spa", dmk:"Третмани за лице и тело", den:"Face and body treatments", url:"rooms.html#wellness", cat_mk:"Wellness", cat_en:"Wellness"},
    {mk:"Сауна", en:"Sauna", dmk:"Финска сауна и парна бања", den:"Finnish sauna and steam room", url:"rooms.html#wellness", cat_mk:"Wellness", cat_en:"Wellness"},
    {mk:"Свадбена сала", en:"Wedding hall", dmk:"Простор за 250 гости", den:"Space for 250 guests", url:"gallery.html#spaces", cat_mk:"Простории", cat_en:"Spaces"},
    {mk:"Летна тераса", en:"Summer terrace", dmk:"На отворено, со поглед кон градината", den:"Outdoors, with a garden view", url:"gallery.html#spaces", cat_mk:"Простории", cat_en:"Spaces"},
    {mk:"Организација на настани", en:"Event organisation", dmk:"Свадби, веридби, фирмени прослави", den:"Weddings, engagements, corporate events", url:"services.html#events", cat_mk:"Услуга", cat_en:"Service"},
    {mk:"Подарочни картички", en:"Gift cards", dmk:"Подарете доживување", den:"Give an experience", url:"services.html#gift", cat_mk:"Услуга", cat_en:"Service"},
    {mk:"Најчести прашања", en:"FAQ", dmk:"Одговори на најчестите прашања", den:"Answers to common questions", url:"contact.html#faq", cat_mk:"Помош", cat_en:"Help"},
  ];
  // menu dishes and room types are added to the search index dynamically further below

  function buildFullSearchIndex(){
    const menuItems = DATA.menu.map(m=>({
      mk:m.name_mk, en:m.name_en, dmk:m.d_mk, den:m.d_en, url:"menu.html", cat_mk:"Мени", cat_en:"Menu"
    }));
    const roomItems = DATA.rooms.map(r=>({
      mk:r.mk, en:r.en, dmk:r.dmk, den:r.den, url:"rooms.html", cat_mk:"Соба", cat_en:"Room"
    }));
    return SEARCH_INDEX.concat(menuItems, roomItems);
  }

  function initSearch(){
    const toggleBtns = document.querySelectorAll('[data-search-toggle]');
    const overlay = document.getElementById('searchOverlay');
    const input = document.getElementById('searchInput');
    const results = document.getElementById('searchResults');
    if(!overlay || !input || !results) return;

    function open(){
      overlay.classList.add('show');
      setTimeout(()=> input.focus(), 50);
      renderResults('');
    }
    function close(){
      overlay.classList.remove('show');
      input.value = '';
    }
    function renderResults(query){
      const q = query.trim().toLowerCase();
      const index = buildFullSearchIndex();
      const matches = q === '' ? index.slice(0,8) : index.filter(item=>{
        const hay = (item.mk+' '+item.en+' '+item.dmk+' '+item.den).toLowerCase();
        return hay.indexOf(q) !== -1;
      }).slice(0,10);

      if(!matches.length){
        results.innerHTML = `<div class="search-empty">${t('Нема резултати за тоа што го баравте.','No results found for that search.')}</div>`;
        return;
      }
      results.innerHTML = matches.map(m=>`
        <a class="search-result" href="${m.url}">
          <div>
            <h4>${t(m.mk,m.en)}</h4>
            <p>${t(m.dmk,m.den)}</p>
          </div>
          <span class="tag">${t(m.cat_mk,m.cat_en)}</span>
        </a>`).join('');
    }

    toggleBtns.forEach(btn=> btn.addEventListener('click', open));
    overlay.addEventListener('click', (e)=>{ if(e.target === overlay) close(); });
    document.getElementById('searchClose')?.addEventListener('click', close);
    input.addEventListener('input', ()=> renderResults(input.value));
    window.addEventListener('keydown', (e)=>{
      if(e.key === 'Escape' && overlay.classList.contains('show')) close();
      if((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)){ e.preventDefault(); open(); }
    });
  }

  /* ---------------- RENDERERS (each is a no-op if container absent) ---------------- */
  function renderServices(){
    const grid = document.getElementById('svcGrid');
    if(!grid) return;
    grid.innerHTML = DATA.services.map(s=>`
      <div class="icon-card reveal">
        <div class="icon-bubble">${s.icon}</div>
        <h4>${t(s.mk,s.en)}</h4>
        <p>${t(s.dmk,s.den)}</p>
      </div>`).join('');
    initReveal();
  }

  function renderEventList(){
    const list = document.getElementById('eventList');
    if(!list) return;
    list.innerHTML = DATA.events.map(e=>`<li class="value-block"><span class="value-num">—</span><div><h4>${t(e.mk,e.en)}</h4></div></li>`).join('');
  }

  function renderSpaces(){
    const grid = document.getElementById('spacesGrid');
    if(!grid) return;
    grid.innerHTML = DATA.spaces.map(s=>`
      <div class="card reveal">
        <div class="card-media"><img src="${s.img}" alt="${t(s.mk,s.en)}" loading="lazy"></div>
        <div class="card-body">
          <h3>${t(s.mk,s.en)}</h3>
          <p>${t(s.dmk,s.den)}</p>
          <div class="card-foot"><span class="tag">${t('Капацитет','Capacity')}: ${s.cap}</span></div>
        </div>
      </div>`).join('');
    initReveal();
  }

  let activeMenuCat = 'all';
  function renderMenu(){
    const tabs = document.getElementById('menuTabs');
    const grid = document.getElementById('menuGrid');
    if(!tabs || !grid) return;
    tabs.innerHTML = DATA.menuCats.map(c=>`<button class="filter-chip ${c.id===activeMenuCat?'active':''}" data-cat="${c.id}">${t(c.mk,c.en)}</button>`).join('');
    tabs.querySelectorAll('button').forEach(b=> b.addEventListener('click', ()=>{ activeMenuCat = b.dataset.cat; renderMenu(); }));

    const items = DATA.menu.filter(m=> activeMenuCat==='all' || m.cat===activeMenuCat);
    grid.innerHTML = items.map(m=>{
      const idx = DATA.menu.indexOf(m);
      return `
      <div class="dish">
        <div class="dish-top">
          <span class="dish-name">${t(m.name_mk,m.name_en)}</span>
          <span class="dish-price">${m.price}</span>
        </div>
        <p class="dish-desc">${t(m.d_mk,m.d_en)}</p>
        <button class="dish-more" data-idx="${idx}"><span class="ring">i</span>${t('Прехранбена вредност','Nutrition info')}</button>
      </div>`;
    }).join('');
    grid.querySelectorAll('.dish-more').forEach(btn=>{
      btn.addEventListener('click', ()=> openNutrition(btn, DATA.menu[+btn.dataset.idx]));
    });
  }

  function renderOffers(){
    const grid = document.getElementById('offersGrid');
    if(!grid) return;
    grid.innerHTML = DATA.offers.map(o=>`
      <div class="card reveal">
        <div class="card-media"><img src="${o.img}" alt="${t(o.mk,o.en)}" loading="lazy"></div>
        <div class="card-body">
          <span class="tag">${o.price}</span>
          <h3>${t(o.mk,o.en)}</h3>
          <p>${t(o.dmk,o.den)}</p>
          <div class="card-foot"><a href="contact.html#reserve" class="link-arrow">${t('Резервирај','Reserve')} →</a></div>
        </div>
      </div>`).join('');
    initReveal();
  }

  function renderTeam(){
    const grid = document.getElementById('teamGrid');
    if(!grid) return;
    grid.innerHTML = DATA.team.map(m=>`
      <div class="team-card reveal">
        <div class="card-media"><img src="${m.img}" alt="${t(m.mk,m.en)}" loading="lazy"></div>
        <h4>${t(m.mk,m.en)}</h4>
        <span>${t(m.rmk,m.ren)}</span>
      </div>`).join('');
    initReveal();
  }

  function renderReviews(){
    const grid = document.getElementById('reviewsGrid');
    if(!grid) return;
    grid.innerHTML = DATA.reviews.map(r=>`
      <div class="review-card reveal">
        <div class="stars">★★★★★</div>
        <p>"${t(r.mk,r.en)}"</p>
        <div class="reviewer"><img src="${r.img}" alt="${r.name}"><div><b>${r.name}</b><span>Google Reviews</span></div></div>
      </div>`).join('');
    initReveal();
  }

  let activeGalleryCat = 'all';
  function renderGallery(){
    const tabs = document.getElementById('galleryTabs');
    const grid = document.getElementById('galleryGrid');
    if(!tabs || !grid) return;
    const cats = [{id:'all',mk:'Сите',en:'All'},{id:'food',mk:'Храна',en:'Food'},{id:'interior',mk:'Ентериер',en:'Interior'},{id:'exterior',mk:'Екстериер',en:'Exterior'},{id:'events',mk:'Настани',en:'Events'}];
    tabs.innerHTML = cats.map(c=>`<button class="filter-chip ${c.id===activeGalleryCat?'active':''}" data-cat="${c.id}">${t(c.mk,c.en)}</button>`).join('');
    tabs.querySelectorAll('button').forEach(b=> b.addEventListener('click', ()=>{ activeGalleryCat = b.dataset.cat; renderGallery(); }));
    const items = DATA.gallery.filter(g=> activeGalleryCat==='all' || g.cat===activeGalleryCat);
    grid.innerHTML = items.map((g,i)=>`<a href="${g.img}" target="_blank" rel="noopener"><figure class="${i===0?'wide':''}"><img src="${g.img}" alt="${t(g.alt_mk,g.alt_en)}" loading="lazy"></figure></a>`).join('');
  }

  function renderFaq(){
    const list = document.getElementById('faqList');
    if(!list) return;
    list.innerHTML = DATA.faq.map((f,i)=>`
      <div class="faq-item">
        <button class="faq-q" aria-expanded="false"><span>${t(f.q_mk,f.q_en)}</span><span class="plus">+</span></button>
        <div class="faq-a"><p>${t(f.a_mk,f.a_en)}</p></div>
      </div>`).join('');
    bindFaqAccordion(list);
  }

  function renderRooms(){
    const grid = document.getElementById('roomsGrid');
    if(!grid) return;
    grid.innerHTML = DATA.rooms.map(r=>{
      const amenities = lang==='mk' ? r.am_mk : r.am_en;
      const soldOut = r.left <= 0;
      const bedsLabel = t(r.beds===1?'1 кревет':r.beds+' кревети', r.beds===1?'1 bed':r.beds+' beds');
      const availLabel = soldOut
        ? t('Пополнето','Sold out')
        : t(`${r.left} слободни`, `${r.left} left`);
      return `
      <div class="card room-card reveal">
        <div class="card-media"><img src="${r.img}" alt="${t(r.mk,r.en)}" loading="lazy"></div>
        <div class="card-body">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <h3>${t(r.mk,r.en)}</h3>
            <span class="tag" style="${soldOut?'background:#f2e3e3;color:#a33;':''}">${availLabel}</span>
          </div>
          <p>${t(r.dmk,r.den)}</p>
          <div class="room-amenities">
            <span>${bedsLabel}</span>
            <span>${t('До '+r.cap+' лица','Up to '+r.cap+' guests')}</span>
            ${amenities.map(a=>`<span>${a}</span>`).join('')}
          </div>
          <div class="card-foot">
            <span class="room-price">${r.priceNum}€<span> / ${t('ноќ','night')}</span></span>
            ${soldOut
              ? `<span class="text-sm muted">${t('Не е достапно','Not available')}</span>`
              : `<a href="contact.html#reserve" class="link-arrow">${t('Резервирај','Book')} →</a>`}
          </div>
        </div>
      </div>`;
    }).join('');
    initReveal();
  }

  function renderAmenities(){
    const grid = document.getElementById('amenitiesGrid');
    if(!grid) return;
    grid.innerHTML = DATA.amenities.map(a=>`
      <div class="icon-card reveal center">
        <div class="icon-bubble" style="margin:0 auto var(--sp-3);font-size:1.4rem;">${a.icon}</div>
        <h4>${t(a.mk,a.en)}</h4>
        <p>${t(a.dmk,a.den)}</p>
        <p class="text-sm" style="margin-top:8px;color:var(--accent-text);font-weight:600;">
          ${t('Дневен влез','Day pass')}: ${a.dayPass} ${t('ден','MKD')}
        </p>
        <p class="text-sm muted" style="margin-top:2px;">${t('бесплатно за гости на соба','free for room guests')}</p>
      </div>`).join('');
    initReveal();
  }

  function renderAll(){
    renderServices();
    renderEventList();
    renderSpaces();
    renderMenu();
    renderOffers();
    renderTeam();
    renderReviews();
    renderGallery();
    renderFaq();
    renderRooms();
    renderAmenities();
  }

  /* ---------------- INIT ---------------- */
  document.addEventListener('DOMContentLoaded', function(){
    const yearEl = document.getElementById('year');
    if(yearEl) yearEl.textContent = new Date().getFullYear();

    initHeader();
    initMobileNav();
    setActiveNav();
    initLangSwitch();
    initCookieBanner();
    initForms();
    initSearch();
    applyLang();   // also triggers renderAll()
    initReveal();
  });

})();
