// ===== STICKY HEADER =====
window.addEventListener('scroll', () => {
    document.getElementById('mainHeader')?.classList.toggle('scrolled', window.scrollY > 50);
});

// ===== FLOATING MUSIC NOTES =====
function createNotes() {
    const container = document.getElementById('heroNotes');
    if (!container) return;
    const notes = ['🎵','🎶','🎸','🎹','🎺','🎻','🥁','🪗'];
    for (let i = 0; i < 18; i++) {
        const n = document.createElement('div');
        n.className = 'note';
        n.textContent = notes[Math.floor(Math.random() * notes.length)];
        n.style.cssText = `
            left:${Math.random()*100}%;
            font-size:${16+Math.random()*22}px;
            animation-duration:${10+Math.random()*18}s;
            animation-delay:${Math.random()*12}s;
            opacity:${0.04+Math.random()*0.08};
        `;
        container.appendChild(n);
    }
}

// ===== SCROLL REVEAL =====
function initReveal() {
    const obs = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

// ===== PRODUCT FILTER =====
function filterProducts(cat, btn) {
    document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.product-card[data-cat]').forEach(card => {
        const show = cat === 'all' || card.dataset.cat === cat;
        card.style.display = show ? 'block' : 'none';
        if (show) { card.style.animation = 'none'; card.offsetHeight; card.style.animation = 'fadeInUp 0.4s ease'; }
    });
}

// ===== CART =====
function getCart() {
    return JSON.parse(localStorage.getItem('mosiqati_cart') || '[]');
}
function saveCart(items) {
    localStorage.setItem('mosiqati_cart', JSON.stringify(items));
    updateCartCount();
}
function addToCart(name, price = 0, img = '', ev) {
    const items = getCart();
    const existing = items.find(item => item.name === name);
    if (existing) {
        existing.qty += 1;
    } else {
        items.push({ name, price, img, qty: 1 });
    }
    saveCart(items);
    showNotification(`🛒 تمت إضافة "${name}" إلى السلة!`);
    const btn = (ev && ev.target) || (window.event && window.event.target);
    if (btn) {
        btn.classList.add('pulse-once');
        setTimeout(function(){ btn.classList.remove('pulse-once'); }, 600);
    }
}
function updateCartCount() {
    const total = getCart().reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('#cartCount,.cart-count').forEach(el => el.textContent = total);
}
function changeQty(name, amount) {
    const items = getCart();
    const item = items.find(i => i.name === name);
    if (!item) return;
    item.qty += amount;
    const updated = items.filter(i => i.qty > 0);
    saveCart(updated);
    renderCartPage();
}
function removeFromCart(name) {
    saveCart(getCart().filter(i => i.name !== name));
    renderCartPage();
}
function clearCart() {
    saveCart([]);
    renderCartPage();
    showNotification('🧹 تم تفريغ السلة');
}
function checkoutCart() {
    const items = getCart();
    if (!items.length) {
        showNotification('السلة فارغة حالياً');
        return;
    }
    showNotification('✅ تم تسجيل طلبك بنجاح، سنتواصل معك قريباً');
}
function renderCartPage() {
    const box = document.getElementById('cartItems');
    if (!box) return;
    const items = getCart();
    if (!items.length) {
        box.innerHTML = `<div class="empty-cart"><span class="big">🛒</span><h2>السلة فارغة</h2><p>اذهب إلى المتجر وأضف المنتجات التي تريدها.</p><a class="btn-gold" href="store.html">تصفح المتجر</a></div>`;
    } else {
        box.innerHTML = items.map(item => `
            <div class="cart-row">
                <img src="${item.img || 'assets/icons/cart.png'}" alt="${item.name}">
                <div>
                    <h3>${item.name}</h3>
                    <p>السعر: ${item.price} دينار</p>
                    <p>مثال: ${item.name} عدد ${item.qty}</p>
                </div>
                <div class="cart-actions">
                    <div class="qty-controls">
                        <button onclick="changeQty('${item.name}', -1)">−</button>
                        <strong>${item.qty}</strong>
                        <button onclick="changeQty('${item.name}', 1)">+</button>
                    </div>
                    <button class="remove-item" onclick="removeFromCart('${item.name}')">حذف</button>
                </div>
            </div>`).join('');
    }
    const qty = items.reduce((sum, item) => sum + item.qty, 0);
    const total = items.reduce((sum, item) => sum + item.qty * item.price, 0);
    const qtyEl = document.getElementById('cartTotalQty');
    const priceEl = document.getElementById('cartTotalPrice');
    if (qtyEl) qtyEl.textContent = qty;
    if (priceEl) priceEl.textContent = `${total} دينار`;
}

// ===== NOTIFICATION =====
function showNotification(msg) {
    const n = document.getElementById('notification');
    if (!n) return;
    n.textContent = msg;
    n.classList.add('show');
    clearTimeout(n._timer);
    n._timer = setTimeout(() => n.classList.remove('show'), 3200);
}

// ===== CONTACT FORM =====
function submitForm(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type=submit]');
    btn.textContent = '⏳ جارٍ الإرسال...';
    btn.disabled = true;
    setTimeout(() => {
        showNotification('✅ تم إرسال رسالتك بنجاح! سنتواصل معك خلال 24 ساعة.');
        e.target.reset();
        btn.textContent = '📤 إرسال الرسالة';
        btn.disabled = false;
    }, 1500);
}

// ===== COUNTDOWN TIMER =====
function startCountdown() {
    const endTime = Date.now() + (2*86400 + 14*3600 + 35*60 + 20) * 1000;
    const saved = localStorage.getItem('mosiqati_countdown');
    const end = saved ? parseInt(saved) : endTime;
    if (!saved) localStorage.setItem('mosiqati_countdown', end);

    setInterval(() => {
        const diff = Math.max(0, end - Date.now());
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        const pad = v => String(v).padStart(2,'0');
        ['cd-days','cd-hours','cd-mins','cd-secs'].forEach((id,i) => {
            const el = document.getElementById(id);
            if (el) el.textContent = pad([d,h,m,s][i]);
        });
    }, 1000);
}

// ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior:'smooth', block:'start' }); }
    });
});

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    createNotes();
    initReveal();
    startCountdown();
    updateCartCount();
    renderCartPage();
});


// ===== DARK MODE / LIGHT MODE TOGGLE =====
function applyTheme() {
    const savedTheme = localStorage.getItem('mosiqati_theme') || 'dark';
    document.body.classList.toggle('light-mode', savedTheme === 'light');
    const btn = document.getElementById('darkModeBtn');
    if (btn) {
        const isEn = localStorage.getItem('mosiqati_lang') === 'en';
        btn.textContent = savedTheme === 'light' ? (isEn ? 'Dark mode' : 'الوضع الليلي') : (isEn ? 'Light mode' : 'الوضع العادي');
    }
}
function toggleDarkMode() {
    const current = localStorage.getItem('mosiqati_theme') || 'dark';
    localStorage.setItem('mosiqati_theme', current === 'dark' ? 'light' : 'dark');
    applyTheme();
}

// ===== ENGLISH / ARABIC TOGGLE =====
const translations = {
'الرئيسية':'Home','المتجر':'Store','الهدايا':'Gifts','العروض':'Offers','العروض الخاصة':'Special offers','من نحن':'About us','نحن من':'About us','تواصل معنا':'Contact us','الوضع الليلي':'Dark mode','الوضع العادي':'Light mode',
'⭐ الرائد في الآلات الموسيقية بالأردن':'⭐ Jordan’s leading musical instrument store','اكتشف':'Discover','عالم الموسيقى':'the world of music','من موسيقاتي':'with MOSIQATI','أكثر من 500 آلة موسيقية من أفضل الماركات العالمية — جودة تُسمع فرقاً، وسعر يناسب الجميع':'More than 500 musical instruments from top global brands — clear quality and prices for everyone','🎸 تسوق الآن':'🎸 Shop now','اعرف أكثر عنّا':'Learn more about us','مرحباً بكم في موسيقاتي':'Welcome to MOSIQATI',
'شحن سريع':'Fast delivery','لجميع محافظات الأردن':'Across all Jordan governorates','ضمان سنة':'One-year warranty','على جميع المنتجات':'On all products','دفع آمن':'Secure payment','كاش أو بطاقة عند الاستلام':'Cash or card on delivery','دعم 24/7':'24/7 support','فريق متخصص دائماً بخدمتك':'A specialized team always ready to help',
'منتجات':'Products','مميزة':'Featured','🔥 الأكثر مبيعاً':'🔥 Best seller','خصم 20%':'20% off','خصم 15%':'15% off','خصم 10%':'10% off','جديد':'New','🏅 مميز':'🏅 Featured','🔥 شعبي':'🔥 Popular','جيتار كلاسيكي':'Classic Guitar','بيانو رقمي 88 مفتاح':'88-Key Digital Piano','طقم درمز أكوستيك':'Acoustic Drum Set','عود عربي أصيل':'Authentic Arabic Oud','أضف للسلة':'Add to cart','اشتري الآن':'Buy now','عرض كل المنتجات ←':'View all products →','عرض كل الهدايا':'View all gifts',
'فلاش سيل الصيف':'Summer flash sale','خصم يصل إلى':'Discount up to','على جيتارات وبيانوات مختارة — العرض ينتهي قريباً!':'On selected guitars and pianos — offer ends soon!','اكتشف العروض الآن':'See offers now','هدايا':'Musical','موسيقية':'Music','باقة المبتدئ الشاملة':'Complete beginner bundle','بطاقة هدية موسيقاتي':'MOSIQATI gift card','سماعات الاستوديو':'Studio headphones',
'تشكيلة واسعة من أفضل الآلات الموسيقية العالمية':'A wide selection of the best global musical instruments','🎵 الكل':'🎵 All','🎸 جيتار':'🎸 Guitar','🎹 بيانو وكيبورد':'🎹 Piano & Keyboard','🥁 إيقاع':'🥁 Percussion','🪗 وتريات':'🪗 Strings','🎺 نفخيات':'🎺 Wind instruments',
'الأسئلة':'Questions','الشائعة':'FAQ','أرسل لنا':'Send us','رسالة':'a message','معلومات':'Contact','التواصل':'Information','العنوان':'Address','الهاتف':'Phone','واتساب':'WhatsApp','البريد الإلكتروني':'Email','ساعات العمل':'Working hours','تابعنا على وسائل التواصل':'Follow us on social media','خريطة الموقع':'Location map','الاسم الكامل *':'Full name *','البريد الإلكتروني *':'Email *','رقم الهاتف':'Phone number','الموضوع *':'Subject *','الرسالة *':'Message *','📤 إرسال الرسالة':'📤 Send message',
'قصتنا، رؤيتنا، وفريقنا الشغوف بالموسيقى':'Our story, vision, and music-loving team','قصة':'Story','تصفح المتجر':'Browse store','سنة خبرة في السوق':'Years of experience','منتج متاح':'Available products','عميل سعيد':'Happy customers','تقييم العملاء':'Customer rating','فريقنا':'Our','المتخصص':'Team','قيمنا':'Our core','الأساسية':'Values','الجودة أولاً':'Quality first','الأمانة':'Honesty','الشغف':'Passion','الابتكار':'Innovation',
'أفضل الأسعار — لفترة محدودة لا تفوّتها!':'Best prices — for a limited time!','العروض':'Offers','الحالية':'Current','خصم':'Discount','مجاني':'Free','شحن مجاني لأي طلب فوق 100 دينار':'Free shipping for orders above 100 JOD','انضم لعضوية':'Join','احصل على خصم 10% دائم على جميع المشتريات + عروض حصرية مبكرة + أولوية التوصيل والدعم':'Get a permanent 10% discount + early exclusive offers + priority delivery and support','سجّل الآن — مجاناً تماماً':'Register now — completely free','📋 شروط العروض':'📋 Offer terms',
'روابط سريعة':'Quick links','الرائد في بيع الآلات الموسيقية في الأردن منذ عام 2010.':'Jordan’s leading musical instrument store since 2010.','الرائد في بيع الآلات الموسيقية في الأردن منذ عام 2010. نقدم أفضل الآلات بأفضل الأسعار مع خدمة عملاء استثنائية.':'Jordan’s leading musical instrument store since 2010. We offer the best instruments at great prices with exceptional customer service.','© 2026 موسيقاتي MOSIQATI — جميع الحقوق محفوظة':'© 2026 MOSIQATI — All rights reserved'
};
const reverseTranslations = Object.fromEntries(Object.entries(translations).map(([a,b]) => [b,a]));
function translateTextNodes(root, dict) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
            if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
            const tag = node.parentElement?.tagName;
            if (['SCRIPT','STYLE','TEXTAREA','INPUT','OPTION'].includes(tag)) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
        }
    });
    const nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
        const original=node.nodeValue;
        const trimmed=original.trim();
        if (dict[trimmed]) node.nodeValue=original.replace(trimmed, dict[trimmed]);
    });
    document.querySelectorAll('[placeholder]').forEach(el=>{ const t=el.getAttribute('placeholder'); if(dict[t]) el.setAttribute('placeholder',dict[t]); });
}
function applyLanguage() {
    const lang = localStorage.getItem('mosiqati_lang') || 'ar';
    const toEnglish = lang === 'en';
    document.documentElement.lang = toEnglish ? 'en' : 'ar';
    document.documentElement.dir = toEnglish ? 'ltr' : 'rtl';
    document.body.style.direction = toEnglish ? 'ltr' : 'rtl';
    const langBtn=document.getElementById('langBtn'); if(langBtn) langBtn.textContent=toEnglish?'AR':'EN';
    document.querySelectorAll('[data-ar][data-en]').forEach(el => { el.textContent = toEnglish ? el.dataset.en : el.dataset.ar; });
    translateTextNodes(document.body, toEnglish ? translations : reverseTranslations);
    applyTheme();
}
function toggleLang() {
    const current = localStorage.getItem('mosiqati_lang') || 'ar';
    localStorage.setItem('mosiqati_lang', current === 'ar' ? 'en' : 'ar');
    applyLanguage();
}
document.addEventListener('DOMContentLoaded', () => { applyLanguage(); applyTheme(); updateCartCount(); renderCartPage(); });

// FIX: extra click handler for add-to-cart buttons
function initAddButtonsFallback() {
    document.querySelectorAll('.product-card .btn-add').forEach(function(btn){
        if (btn.dataset.cartBound === '1') return;
        btn.dataset.cartBound = '1';
        btn.addEventListener('click', function(e){
            var before = getCart().reduce(function(sum, item){ return sum + item.qty; }, 0);
            setTimeout(function(){
                var after = getCart().reduce(function(sum, item){ return sum + item.qty; }, 0);
                if (after === before) {
                    var card = btn.closest('.product-card');
                    var nameEl = card ? card.querySelector('h3') : null;
                    var priceEl = card ? card.querySelector('.price') : null;
                    var imgEl = card ? card.querySelector('.product-img') : null;
                    var name = nameEl ? nameEl.textContent.trim() : 'منتج';
                    var priceMatch = priceEl ? priceEl.textContent.match(/[0-9]+/) : null;
                    var price = priceMatch ? parseInt(priceMatch[0], 10) : 0;
                    var img = imgEl ? imgEl.getAttribute('src') : '';
                    addToCart(name, price, img, e);
                }
            }, 20);
        });
    });
}
document.addEventListener('DOMContentLoaded', initAddButtonsFallback);
