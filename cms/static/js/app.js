// ══════════════════════════════════════════════════════
// Via VS SPA — Core Application
// ══════════════════════════════════════════════════════

let currentUser = JSON.parse(localStorage.getItem('bb_user') || 'null');
let darkMode = localStorage.getItem('bb_dark') === 'true';

// ─── Router ───
function navigate(hash) { window.location.hash = hash; }

function router() {
    const hash = window.location.hash.slice(1) || '/';
    const root = document.getElementById('page-root');
    root.innerHTML = '<div class="text-center py-5"><div class="spinner-border text-warning"></div></div>';
    renderNavbar();
    switch(hash) {
        case '/': renderLanding(root); break;
        case '/login': renderLogin(root); break;
        case '/register': renderRegister(root); break;
        case '/dashboard/consumer': renderConsumerDash(root); break;
        case '/dashboard/contractor': renderContractorDash(root); break;
        case '/dashboard/supplier': renderSupplierDash(root); break;
        case '/dashboard/labourer': renderLabourerDash(root); break;
        case '/dashboard/admin': renderAdminDash(root); break;
        default: root.innerHTML = '<div class="text-center py-5"><h2>404 — Page Not Found</h2><a href="#/" class="btn btn-yellow mt-3">Go Home</a></div>';
    }
    window.scrollTo(0, 0);
}

window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', () => { if(darkMode) document.documentElement.setAttribute('data-bs-theme','dark'); router(); initChatbot(); });

// ─── Navbar ───
function renderNavbar() {
    const isDash = window.location.hash.includes('/dashboard');
    const nav = document.getElementById('navbar');
    nav.className = 'navbar navbar-expand-lg navbar-bb fixed-top';
    if(isDash && currentUser) {
        nav.innerHTML = `<div class="container-fluid px-4">
            <a class="navbar-brand fw-bold text-uppercase" href="#/"><i class="bi bi-house-door-fill" style="color: #FFD700;"></i> <span style="color: #000000; text-shadow: 1px 1px 2px rgba(255,255,255,0.8);">VIA</span><span style="color: #FFD700;">VS</span></a>
            <div class="ms-auto d-flex align-items-center gap-3">
                <button class="btn btn-sm btn-outline-light d-lg-none" onclick="document.querySelector('.sidebar').classList.toggle('show')"><i class="bi bi-list"></i></button>
                <span class="text-light small d-none d-md-inline"><i class="bi bi-bell me-1"></i> 3</span>
                <button class="btn btn-sm btn-outline-light" onclick="toggleTheme()"><i class="bi bi-${darkMode?'sun':'moon'}"></i></button>
                <div class="dropdown">
                    <button class="btn btn-sm btn-yellow dropdown-toggle" data-bs-toggle="dropdown">${currentUser.name||currentUser.email}</button>
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li><a class="dropdown-item" href="#/dashboard/${currentUser.role}"><i class="bi bi-speedometer2 me-2"></i>Dashboard</a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item text-danger" href="#" onclick="logout()"><i class="bi bi-box-arrow-right me-2"></i>Logout</a></li>
                    </ul>
                </div>
            </div>
        </div>`;
    } else {
        nav.innerHTML = `<div class="container">
            <a class="navbar-brand fw-bold text-uppercase" href="#/"><i class="bi bi-house-door-fill" style="color: #FFD700;"></i> <span style="color: #000000; text-shadow: 1px 1px 2px rgba(255,255,255,0.8);">VIA</span><span style="color: #FFD700;">VS</span></a>
            <button class="navbar-toggler border-0" data-bs-toggle="collapse" data-bs-target="#navC"><span class="navbar-toggler-icon"></span></button>
            <div class="collapse navbar-collapse" id="navC">
                <ul class="navbar-nav ms-auto me-3">
                    <li class="nav-item"><a class="nav-link" href="#/">Home</a></li>
                    <li class="nav-item"><a class="nav-link" href="#services">Services</a></li>
                    <li class="nav-item"><a class="nav-link" href="#about">About</a></li>
                    <li class="nav-item"><a class="nav-link" href="#contact">Contact</a></li>
                </ul>
                <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-outline-light" onclick="toggleTheme()"><i class="bi bi-${darkMode?'sun':'moon'}"></i></button>
                    <a href="#/login" class="btn btn-sm btn-outline-light">Login</a>
                    <a href="#/register" class="btn btn-sm btn-yellow">Register</a>
                </div>
            </div>
        </div>`;
    }
}

function toggleTheme() { 
    darkMode = !darkMode; 
    localStorage.setItem('bb_dark', darkMode); 
    document.documentElement.setAttribute('data-bs-theme', darkMode ? 'dark' : 'light'); 
    
    // Update global icon
    const themeIcon = document.getElementById('theme-icon');
    if(themeIcon) {
        themeIcon.className = darkMode ? 'bi bi-sun fs-5' : 'bi bi-moon fs-5';
    }
    
    renderNavbar(); 
}
function logout() { fetch('/api/logout').then(()=>{ currentUser = null; localStorage.removeItem('bb_user'); navigate('/'); }); }
async function loginAs(role, email, name) {
    try { await fetch('/api/login', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({role, email, name})}); } catch(e) {}
    currentUser = {role, email, name}; localStorage.setItem('bb_user', JSON.stringify(currentUser)); navigate('/dashboard/'+role);
}

// ─── Animated Counter ───
function animateCounters() {
    document.querySelectorAll('.counter').forEach(el => {
        const target = parseInt(el.dataset.target);
        let current = 0;
        const step = Math.ceil(target / 60);
        const timer = setInterval(() => { current += step; if(current >= target) { current = target; clearInterval(timer); } el.textContent = current.toLocaleString(); }, 25);
    });
}

// ─── Landing Page ───
function renderLanding(root) {
    root.innerHTML = `
    <!-- Hero -->
    <section class="hero d-flex align-items-center">
        <div class="container position-relative" style="z-index:1">
            <div class="row align-items-center">
                <div class="col-lg-7 fade-in-up">
                    <span class="badge bg-light text-dark mb-3 px-3 py-2 rounded-pill shadow-sm"><i class="bi bi-house-door-fill text-yellow"></i> One App For All Problems</span>
                    <h1 class="display-3 mb-4">Smart <span class="text-yellow">Construction</span> Management.</h1>
                    <p class="lead mb-4">Connecting Consumers, Contractors, Suppliers & Skilled Labourers in One Smart Platform. One app for all your construction problems.</p>
                    <div class="d-flex gap-3 flex-wrap">
                        <a href="#/register" class="btn btn-yellow btn-lg px-4"><i class="bi bi-rocket-takeoff me-2"></i>Get Started Free</a>
                        <a href="#services" class="btn btn-outline-light btn-lg px-4"><i class="bi bi-play-circle me-2"></i>Explore</a>
                    </div>
                </div>
                <div class="col-lg-5 mt-4 mt-lg-0 fade-in-up delay-2">
                    <div class="glass-card p-4">
                        <div class="row g-3">
                            <div class="col-6"><div class="stat-card"><div class="stat-number counter" data-target="2840">0</div><div class="stat-label">Contractors</div></div></div>
                            <div class="col-6"><div class="stat-card"><div class="stat-number counter" data-target="12500">0</div><div class="stat-label">Labourers</div></div></div>
                            <div class="col-6"><div class="stat-card"><div class="stat-number counter" data-target="8600">0</div><div class="stat-label">Materials</div></div></div>
                            <div class="col-6"><div class="stat-card"><div class="stat-number counter" data-target="1350">0</div><div class="stat-label">Projects</div></div></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Services -->
    <section class="py-5" id="services">
        <div class="container py-4">
            <div class="text-center mb-5"><h2 class="section-title">Our Services</h2><p class="text-muted mt-3">Everything you need for your construction project</p></div>
            <div class="row g-4">
                ${[{i:'bi-house-gear',t:'Home Construction',d:'End-to-end residential building'},
                   {i:'bi-building',t:'Commercial Projects',d:'Office & commercial complexes'},
                   {i:'bi-palette',t:'Interior Design',d:'Modern interior solutions'},
                   {i:'bi-wrench-adjustable',t:'Renovations',d:'Remodeling & repair work'},
                   {i:'bi-truck',t:'Material Supply',d:'Quality materials delivered'},
                   {i:'bi-people',t:'Skilled Labour',d:'Verified workforce on demand'}
                ].map(s => `<div class="col-md-4 col-sm-6"><div class="service-card h-100"><div class="service-icon"><i class="${s.i} text-warning"></i></div><h5 class="fw-bold">${s.t}</h5><p class="text-muted small">${s.d}</p></div></div>`).join('')}
            </div>
        </div>
    </section>

    <!-- How It Works -->
    <section class="py-5 bg-light" id="about">
        <div class="container py-4">
            <div class="text-center mb-5"><h2 class="section-title">How It Works</h2></div>
            <div class="row g-4 text-center">
                ${[{n:'1',t:'Choose Your Role',d:'Register as Consumer, Contractor, Supplier or Labourer',ic:'bi-person-check'},
                   {n:'2',t:'Find & Connect',d:'Search, compare and connect with verified professionals',ic:'bi-search'},
                   {n:'3',t:'Build Together',d:'Manage projects, track progress and get AI assistance',ic:'bi-hammer'}
                ].map(s => `<div class="col-md-4"><div class="p-4"><div class="rounded-circle bg-warning bg-opacity-10 d-inline-flex align-items-center justify-content-center mb-3" style="width:80px;height:80px"><i class="${s.ic} fs-2 text-warning"></i></div><h5 class="fw-bold">${s.t}</h5><p class="text-muted">${s.d}</p></div></div>`).join('')}
            </div>
        </div>
    </section>

    <!-- Portals -->
    <section class="py-5">
        <div class="container py-4">
            <div class="text-center mb-5"><h2 class="section-title">4 Smart Portals</h2><p class="text-muted mt-3">Dedicated dashboards for every role</p></div>
            <div class="row g-4">
                ${[{ic:'bi-person',t:'Consumer',d:'Find contractors, track projects, get AI estimates',c:'primary'},
                   {ic:'bi-tools',t:'Contractor',d:'Manage projects, hire labour, order materials',c:'warning'},
                   {ic:'bi-box-seam',t:'Supplier',d:'List materials, manage stock & orders',c:'success'},
                   {ic:'bi-person-workspace',t:'Labourer',d:'Find jobs, manage skills, track earnings',c:'info'}
                ].map(p => `<div class="col-md-3 col-sm-6"><div class="service-card h-100 text-center"><i class="${p.ic} fs-1 text-${p.c} mb-3"></i><h5 class="fw-bold">${p.t}</h5><p class="text-muted small">${p.d}</p><a href="#/login" class="btn btn-sm btn-outline-dark mt-2">Enter Portal →</a></div></div>`).join('')}
            </div>
        </div>
    </section>

    <!-- Testimonials -->
    <section class="py-5 bg-light">
        <div class="container py-4">
            <div class="text-center mb-5"><h2 class="section-title">What Users Say</h2></div>
            <div class="row g-4 justify-content-center">
                ${[{n:'Arjun M.',r:'Consumer',q:'Via VS helped me find the perfect contractor for my home. The AI chatbot gave accurate cost estimates!',s:5},
                   {n:'Kavita S.',r:'Contractor',q:'Managing my projects and labour is so much easier now. The material ordering system is brilliant.',s:5},
                   {n:'Ravi P.',r:'Supplier',q:'My sales increased 40% after listing on Via VS. Great platform for construction materials.',s:4}
                ].map(t => `<div class="col-md-4"><div class="testimonial-card h-100"><div class="testimonial-stars mb-2">${'★'.repeat(t.s)}${'☆'.repeat(5-t.s)}</div><p class="mb-3">"${t.q}"</p><div class="fw-bold">${t.n}</div><small class="text-muted">${t.r}</small></div></div>`).join('')}
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer class="footer py-5">
        <div class="container">
            <div class="row g-4">
                <div class="col-lg-4">
                    <h4 class="fw-bold text-uppercase mb-3">🏗️ <span style="color: #000000; text-shadow: 1px 1px 2px rgba(255,255,255,0.8);">VIA</span><span style="color: #FFD700;">VS</span></h4>
                    <p class="small text-white">Connecting Consumers, Contractors, Suppliers & Skilled Labourers in One Smart Platform.</p>
                </div>
                <div class="col-lg-2"><h6 class="text-white mb-3">Platform</h6><ul class="list-unstyled small"><li class="mb-2"><a href="#/login">Consumer</a></li><li class="mb-2"><a href="#/login">Contractor</a></li><li class="mb-2"><a href="#/login">Supplier</a></li><li class="mb-2"><a href="#/login">Labourer</a></li></ul></div>
                <div class="col-lg-2"><h6 class="text-white mb-3">Company</h6><ul class="list-unstyled small"><li class="mb-2"><a href="#about">About</a></li><li class="mb-2"><a href="#">Careers</a></li><li class="mb-2"><a href="#">Blog</a></li><li class="mb-2"><a href="#contact">Contact</a></li></ul></div>
                <div class="col-lg-4"><h6 class="text-white mb-3">Contact</h6><p class="small mb-1"><i class="bi bi-envelope me-2"></i>hello@viavs.in</p><p class="small mb-1"><i class="bi bi-phone me-2"></i>+91 98765 43210</p><p class="small"><i class="bi bi-geo-alt me-2"></i>Mumbai, India</p>
                    <div class="d-flex gap-3 mt-3"><a href="#" class="text-warning fs-5"><i class="bi bi-facebook"></i></a><a href="#" class="text-warning fs-5"><i class="bi bi-twitter-x"></i></a><a href="#" class="text-warning fs-5"><i class="bi bi-linkedin"></i></a><a href="#" class="text-warning fs-5"><i class="bi bi-instagram"></i></a></div>
                </div>
            </div>
            <hr class="border-secondary mt-4"><p class="text-center small mb-0">© 2026 Via VS. All rights reserved.</p>
        </div>
    </footer>`;
    setTimeout(animateCounters, 300);
}

// ─── Login ───
function renderLogin(root) {
    root.innerHTML = `<div class="auth-page"><div class="auth-card fade-in-up">
        <div class="text-center mb-4"><h3 class="fw-bold">🏗️ Welcome Back</h3><p class="text-muted">Login to your Via VS account</p></div>
        <div class="role-selector row g-2 mb-4">
            ${['consumer','contractor','supplier','labourer'].map((r,i) => `<div class="col-6"><div class="form-check p-0"><input class="form-check-input d-none" type="radio" name="role" id="r_${r}" value="${r}" ${i===0?'checked':''}><label class="form-check-label d-block" for="r_${r}"><i class="bi bi-${['person','tools','box-seam','person-workspace'][i]} me-1"></i>${r[0].toUpperCase()+r.slice(1)}</label></div></div>`).join('')}
        </div>
        <form onsubmit="handleLogin(event)">
            <div class="mb-3"><label class="form-label small fw-bold">Mobile Number</label>
                <div class="input-group">
                    <span class="input-group-text bg-transparent">+91</span>
                    <input type="tel" class="form-control" id="login-mobile" value="9876543210" pattern="[0-9]{10}" required>
                    <button class="btn btn-outline-secondary" type="button" onclick="alert('OTP sent via SMS! (Mock OTP: 1234)')">Get OTP</button>
                </div>
            </div>
            <div class="mb-4"><label class="form-label small fw-bold">Enter OTP</label><input type="text" class="form-control" id="login-otp" placeholder="4-digit OTP" value="1234" pattern="[0-9]{4}" required></div>
            <button type="submit" class="btn btn-yellow w-100 py-2 mb-3"><i class="bi bi-box-arrow-in-right me-2"></i>Login via OTP</button>
        </form>
        <p class="text-center small mb-0">Don't have an account? <a href="#/register" class="text-warning fw-bold">Register</a></p>
    </div></div>`;
}

function handleLogin(e) {
    e.preventDefault();
    const role = document.querySelector('input[name="role"]:checked').value;
    const mobile = document.getElementById('login-mobile').value;
    const otp = document.getElementById('login-otp').value;
    
    if(otp !== '1234') {
        alert('Invalid OTP. Please use 1234 for this demo.');
        return;
    }
    
    // Pass mock email/name based on mobile number
    loginAs(role, mobile + '@viavs.in', 'User ' + mobile.slice(-4));
}

// ─── Register ───
function renderRegister(root) {
    root.innerHTML = `<div class="auth-page"><div class="auth-card fade-in-up" style="max-width:500px">
        <div class="text-center mb-4"><h3 class="fw-bold">🏗️ Join Via VS</h3><p class="text-muted">Create your account</p></div>
        <div class="role-selector row g-2 mb-4">
            ${['consumer','contractor','supplier','labourer'].map((r,i) => `<div class="col-6"><div class="form-check p-0"><input class="form-check-input d-none" type="radio" name="reg-role" id="rr_${r}" value="${r}" ${i===0?'checked':''}><label class="form-check-label d-block" for="rr_${r}"><i class="bi bi-${['person','tools','box-seam','person-workspace'][i]} me-1"></i>${r[0].toUpperCase()+r.slice(1)}</label></div></div>`).join('')}
        </div>
        <form onsubmit="handleRegister(event)">
            <div class="row g-3"><div class="col-6"><label class="form-label small fw-bold">Full Name</label><input type="text" class="form-control" id="reg-name" required></div>
            <div class="col-6"><label class="form-label small fw-bold">Phone</label><input type="tel" class="form-control" id="reg-phone" required></div></div>
            <div class="mb-3 mt-3"><label class="form-label small fw-bold">Email</label><input type="email" class="form-control" id="reg-email" required></div>
            <div class="mb-3"><label class="form-label small fw-bold">Password</label>
                <div class="input-group">
                    <input type="password" class="form-control" id="reg-pass" required>
                    <button class="btn btn-outline-secondary" type="button" onclick="const p = document.getElementById('reg-pass'); const i = this.querySelector('i'); if(p.type === 'password') { p.type = 'text'; i.classList.replace('bi-eye', 'bi-eye-slash'); } else { p.type = 'password'; i.classList.replace('bi-eye-slash', 'bi-eye'); }"><i class="bi bi-eye"></i></button>
                </div>
            </div>
            <div class="form-check mb-3"><input class="form-check-input" type="checkbox" id="terms" required><label class="form-check-label small" for="terms">I agree to the <a href="#" class="text-warning">Terms & Conditions</a></label></div>
            <button type="submit" class="btn btn-yellow w-100 py-2 mb-3"><i class="bi bi-person-plus me-2"></i>Create Account</button>
            <button type="button" class="btn btn-outline-secondary w-100 py-2 mb-3"><i class="bi bi-google me-2"></i>Sign up with Google</button>
        </form>
        <p class="text-center small mb-0">Already have an account? <a href="#/login" class="text-warning fw-bold">Login</a></p>
    </div></div>`;
}

function handleRegister(e) {
    e.preventDefault();
    const role = document.querySelector('input[name="reg-role"]:checked').value;
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    loginAs(role, email, name);
}

// ─── Chatbot (Web-Search Powered) ───
function toggleChat() {
    const w = document.getElementById('chatbot-window');
    w.classList.toggle('d-none');
    if(!w.classList.contains('d-none') && !w.innerHTML) initChatbot();
}

function initChatbot() {
    const w = document.getElementById('chatbot-window');
    w.innerHTML = `
        <div class="chatbot-header">
            <div class="d-flex align-items-center gap-2">
                <span class="fs-4">🤖</span>
                <div><div class="fw-bold">Via VS AI</div><small style="opacity:.7">Online • Web-Powered 🌐</small></div>
            </div>
            <div class="d-flex align-items-center gap-1">
                <button class="btn btn-sm px-2 py-0" style="color:rgba(255,255,255,.7);font-size:11px;" onclick="clearChatHistory()" title="Clear chat">🗑️</button>
                <button class="btn btn-sm btn-close btn-close-white" onclick="toggleChat()"></button>
            </div>
        </div>
        <div class="chatbot-messages" id="chat-msgs">
            <div class="chat-msg bot"><span>🤖</span><div class="chat-bubble">👋 Hi! I'm <b>Via VS AI</b> — your web-powered smart assistant!<br><br>I can answer <b>any question</b> by searching the internet in real-time. Try asking about:<br>• 🏗️ Construction costs & materials<br>• 🌍 General knowledge & current events<br>• 💻 Tech, science, math & more<br>• 📋 Anything you're curious about!</div></div>
        </div>
        <div class="chatbot-chips" id="chat-chips">
            <button onclick="sendChat('What is the cost to build 1000 sqft house in India?')">💰 Cost estimate</button>
            <button onclick="sendChat('Latest cement prices in India 2026')">🧱 Cement prices</button>
            <button onclick="sendChat('What is artificial intelligence?')">🧠 What is AI?</button>
            <button onclick="sendChat('Top 10 tips for home construction')">🏠 Building tips</button>
            <button onclick="sendChat('Weather in Mumbai today')">🌤️ Weather</button>
            <button onclick="sendChat('How to reduce construction costs?')">📉 Save money</button>
        </div>
        <div class="chatbot-input-bar">
            <input type="text" id="chat-input" placeholder="Ask me anything... I'll search the web! 🌐" onkeydown="if(event.key==='Enter')sendChat()">
            <button onclick="sendChat()">➤</button>
        </div>`;
}

function formatBotReply(text) {
    // Convert markdown-like formatting to HTML
    let html = text
        .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')           // **bold**
        .replace(/\*(.*?)\*/g, '<i>$1</i>')                // *italic*
        .replace(/^### (.*$)/gm, '<b style="font-size:1.05em">$1</b>')  // ### heading
        .replace(/^## (.*$)/gm, '<b style="font-size:1.1em">$1</b>')    // ## heading
        .replace(/^# (.*$)/gm, '<b style="font-size:1.15em">$1</b>')    // # heading
        .replace(/^[-•] (.*$)/gm, '&nbsp;&nbsp;• $1')      // bullet lists
        .replace(/^\d+\. (.*$)/gm, (m, p1, offset, str) => `&nbsp;&nbsp;${m}`)  // numbered lists
        .replace(/\n/g, '<br>');                            // line breaks
    return html;
}

async function sendChat(text) {
    const input = document.getElementById('chat-input');
    const msg = text || input.value.trim();
    if(!msg) return;
    if(input) input.value = '';
    
    // Hide chips after first message
    const chips = document.getElementById('chat-chips');
    if(chips) chips.style.display = 'none';
    
    const msgs = document.getElementById('chat-msgs');
    msgs.innerHTML += `<div class="chat-msg user"><div class="chat-bubble">${msg}</div></div>`;
    msgs.innerHTML += `<div class="chat-msg bot" id="typing"><span>🤖</span><div class="chat-bubble"><div class="d-flex align-items-center gap-2"><div class="spinner-border spinner-border-sm text-warning" role="status"></div><span>Searching the web & thinking...</span></div></div></div>`;
    msgs.scrollTop = msgs.scrollHeight;
    
    try {
        const res = await fetch('/api/chat', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({message: msg})});
        const data = await res.json();
        const typingEl = document.getElementById('typing');
        if(typingEl) typingEl.remove();
        
        const webBadge = data.web_searched 
            ? '<div style="font-size:10px;opacity:.6;margin-top:6px;"><i class="bi bi-globe2"></i> Powered by web search</div>' 
            : '';
        msgs.innerHTML += `<div class="chat-msg bot"><span>🤖</span><div class="chat-bubble">${formatBotReply(data.reply)}${webBadge}</div></div>`;
    } catch(e) {
        const typingEl = document.getElementById('typing');
        if(typingEl) typingEl.remove();
        msgs.innerHTML += `<div class="chat-msg bot"><span>🤖</span><div class="chat-bubble">⚠️ Sorry, I'm having trouble connecting. Please try again in a moment.</div></div>`;
    }
    msgs.scrollTop = msgs.scrollHeight;
}

async function clearChatHistory() {
    try { await fetch('/api/chat/clear', {method:'POST'}); } catch(e) {}
    initChatbot();
}
