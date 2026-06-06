// ══════════════════════════════════════════════════════
// Via VS — Dashboard Pages
// ══════════════════════════════════════════════════════

let favourites = JSON.parse(localStorage.getItem('bb_favs') || '[]');
let cachedContractors = [];

// ─── Helper: Sidebar ───
function dashSidebar(role, active) {
    const menus = {
        consumer: [{ i: 'bi-speedometer2', t: 'Overview', k: 'overview' }, { i: 'bi-search', t: 'Find Contractors', k: 'contractors' }, { i: 'bi-folder', t: 'My Projects', k: 'projects' }, { i: 'bi-heart', t: 'Favourites', k: 'favourites' }, { i: 'bi-chat-dots', t: 'Messages', k: 'messages' }],
        contractor: [{ i: 'bi-speedometer2', t: 'Overview', k: 'overview' }, { i: 'bi-box-seam', t: 'Materials', k: 'materials' }, { i: 'bi-people', t: 'Labourers', k: 'labourers' }, { i: 'bi-folder', t: 'Projects', k: 'projects' }, { i: 'bi-truck', t: 'Deliveries', k: 'deliveries' }, { i: 'bi-cash-stack', t: 'Budget', k: 'budget' }],
        supplier: [{ i: 'bi-speedometer2', t: 'Overview', k: 'overview' }, { i: 'bi-box-seam', t: 'My Materials', k: 'materials' }, { i: 'bi-cart', t: 'Orders', k: 'orders' }, { i: 'bi-truck', t: 'Delivery', k: 'delivery' }, { i: 'bi-graph-up', t: 'Analytics', k: 'analytics' }],
        labourer: [{ i: 'bi-speedometer2', t: 'Overview', k: 'overview' }, { i: 'bi-bell', t: 'Job Offers', k: 'jobs' }, { i: 'bi-person-badge', t: 'My Profile', k: 'profile' }, { i: 'bi-wallet2', t: 'Earnings', k: 'earnings' }],
        admin: [{ i: 'bi-speedometer2', t: 'Overview', k: 'overview' }, { i: 'bi-people', t: 'Users', k: 'users' }, { i: 'bi-shield-check', t: 'Verification', k: 'verify' }, { i: 'bi-graph-up', t: 'Analytics', k: 'analytics' }, { i: 'bi-exclamation-triangle', t: 'Complaints', k: 'complaints' }]
    };
    return `<div class="sidebar"><div class="px-3 mb-4"><small class="text-warning text-uppercase fw-bold" style="letter-spacing:1px">${role} Portal</small></div>
        ${(menus[role] || []).map(m => `<a class="nav-link ${m.k === active ? 'active' : ''}" href="#" onclick="event.preventDefault();switchSection('${role}','${m.k}',this)"><i class="${m.i}"></i>${m.t}</a>`).join('')}
        <div class="mt-auto px-3 pt-4"><a class="nav-link text-danger" href="#" onclick="logout()"><i class="bi bi-box-arrow-left"></i>Logout</a></div></div>`;
}

function switchSection(role, section, el) {
    document.querySelectorAll('.sidebar .nav-link').forEach(a => a.classList.remove('active'));
    if (el) {
        el.classList.add('active');
    } else {
        const link = document.querySelector(`.sidebar .nav-link[onclick*="'${section}'"]`);
        if(link) link.classList.add('active');
    }
    const content = document.querySelector('.dash-content');
    if (!content) return;
    const fn = sectionRenderers[role + '_' + section];
    if (fn) fn(content);
}

// Section content renderers
const sectionRenderers = {};

function statCard(icon, color, label, value, action='') {
    return `<div class="col-md-3 col-6"><div class="dash-card card p-3" ${action ? `onclick="${action}" style="cursor:pointer; transition:transform 0.2s" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform='none'"` : ''}><div class="d-flex align-items-center gap-3"><div class="dash-stat-icon bg-${color} bg-opacity-10 text-${color}"><i class="bi ${icon}"></i></div><div><div class="small text-muted">${label}</div><div class="fs-5 fw-bold">${value}</div></div></div></div></div>`;
}

// ══════════════════════════════════════════════════════
// Consumer Dashboard
// ══════════════════════════════════════════════════════
let consumerProjects = [];

async function renderConsumerDash(root) {
    try { 
        const r1 = await fetch('/api/contractors'); cachedContractors = await r1.json(); 
        const r2 = await fetch('/api/projects'); const allProj = await r2.json();
        consumerProjects = allProj.filter(p => p.project_type === 'consumer');
    } catch (e) { }
    root.innerHTML = dashSidebar('consumer', 'overview') + `<div class="dash-content" id="dash-content"></div>`;
    sectionRenderers['consumer_overview'] = renderConsumerOverview;
    sectionRenderers['consumer_contractors'] = renderConsumerContractors;
    sectionRenderers['consumer_projects'] = renderConsumerProjects;
    sectionRenderers['consumer_favourites'] = renderConsumerFavourites;
    sectionRenderers['consumer_messages'] = renderConsumerMessages;
    renderConsumerOverview(document.getElementById('dash-content'));
}

function renderConsumerOverview(el) {
    el.innerHTML = `<h4 class="fw-bold mb-1">Welcome back, ${currentUser?.name || 'User'}! 👋</h4>
        <p class="text-muted mb-4">Here's your construction overview</p>
        <div class="row g-3 mb-4">
            ${statCard('bi-folder', 'primary', 'Active Projects', '3', "switchSection('consumer', 'projects')")}
            ${statCard('bi-people', 'warning', 'Hired Contractors', '5', "switchSection('consumer', 'contractors')")}
            ${statCard('bi-chat-dots', 'info', 'Messages', '12', "switchSection('consumer', 'messages')")}
            ${statCard('bi-heart', 'danger', 'Favourites', favourites.length, "switchSection('consumer', 'favourites')")}
        </div>
        <h5 class="fw-bold mb-3"><i class="bi bi-people me-2"></i>Top Contractors</h5>
        <div class="row g-3">${cachedContractors.slice(0, 3).map(c => contractorCardHTML(c)).join('')}</div>
        <h5 class="fw-bold mt-4 mb-3"><i class="bi bi-kanban me-2"></i>Active Projects</h5>
        <div class="row g-3">${consumerProjects.map(pr => `<div class="col-md-4"><div class="dash-card card p-3"><div class="d-flex justify-content-between mb-2"><span class="fw-bold text-truncate" style="max-width:150px" title="${pr.n}">${pr.n}</span><span class="badge bg-${pr.c}">${pr.s}</span></div><div class="progress" style="height:8px"><div class="progress-bar bg-${pr.c}" style="width:${pr.p}%"></div></div><small class="text-muted mt-1">${pr.p}% complete</small></div></div>`).join('')}</div>`;
}

function renderConsumerContractors(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-search me-2"></i>Find Contractors</h4>
        <div class="dash-card card p-3 mb-4"><div class="d-flex flex-wrap gap-2 align-items-center">
            <div class="input-group" style="max-width:400px"><span class="input-group-text bg-transparent"><i class="bi bi-search"></i></span>
            <input type="text" class="form-control" placeholder="Search contractors..." id="search-contractor" oninput="filterContractors()"></div>
            <div class="d-flex gap-2 flex-wrap">${['All', 'Plumber', 'Electrician', 'Builder', 'Architect', 'Interior Designer'].map((t, i) => `<button class="btn btn-sm ${i === 0 ? 'btn-yellow' : 'btn-outline-secondary'} filter-btn" onclick="filterByType('${t}',this)">${t}</button>`).join('')}</div>
        </div></div>
        <div class="row g-3" id="contractor-grid">${cachedContractors.map(c => contractorCardHTML(c)).join('')}</div>`;
}

function renderConsumerProjects(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-folder me-2"></i>My Projects</h4>
        <button class="btn btn-yellow mb-3" onclick="addConsumerProject()"><i class="bi bi-plus-lg me-1"></i>Start New Project</button>
        <div class="row g-3" id="consumer-projects-grid">${consumerProjects.length ? consumerProjects.map((pr, i) => `<div class="col-md-6"><div class="dash-card card p-3"><div class="d-flex justify-content-between mb-2"><h6 class="fw-bold">${pr.title}</h6><span class="badge bg-${pr.color_class}">${pr.status}</span></div><div class="progress mb-2" style="height:8px"><div class="progress-bar bg-${pr.color_class}" style="width:${pr.progress}%"></div></div><div class="d-flex justify-content-between small text-muted"><span>${pr.progress}% complete</span><span>Budget: ${pr.budget}</span></div><div class="d-flex justify-content-between align-items-center mt-3"><div class="small">Contractor: <strong>${pr.contractor_name}</strong></div><button class="btn btn-sm btn-yellow" onclick="viewProjectDetails('${pr.title}', ${pr.progress})">View Details</button></div></div></div>`).join('') : '<p class="text-muted">No projects found.</p>'}</div>`;
}

async function addConsumerProject() {
    const name = prompt("Enter Project Title (e.g., Bathroom Remodel):");
    if (!name) return;
    const budget = prompt("Enter estimated budget (e.g., ₹2.5L):");
    
    try {
        await fetch('/api/projects', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ title: name, budget: budget || 'TBD', project_type: 'consumer' })
        });
        const r = await fetch('/api/projects');
        const allProj = await r.json();
        consumerProjects = allProj.filter(p => p.project_type === 'consumer');
        renderConsumerProjects(document.getElementById('dash-content'));
    } catch(e) { console.error(e); }
}

function viewProjectDetails(name, progress) {
    alert(`Opening detailed dashboard for ${name}...\n\nCurrent Progress: ${progress}%\nNext Milestone: ${progress < 50 ? 'Basic Structure' : 'Finishing Work'}\n\n(This will open a full project management view in production)`);
}

function renderConsumerFavourites(el) {
    const favContractors = cachedContractors.filter(c => favourites.includes(c.id));
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-heart me-2"></i>Favourite Contractors</h4>
        ${favContractors.length ? `<div class="row g-3">${favContractors.map(c => contractorCardHTML(c)).join('')}</div>` : '<div class="text-center py-5 text-muted"><i class="bi bi-heart fs-1 d-block mb-3"></i><h5>No favourites yet</h5><p>Click the heart icon on a contractor to save them here</p></div>'}`;
}

function renderConsumerMessages(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-chat-dots me-2"></i>Messages</h4>
        <div class="dash-card card">${[{ n: 'Rajesh Kumar', m: 'Your project update is ready...', t: '2 min ago', u: true }, { n: 'Priya Sharma', m: 'I have sent the floor plan...', t: '1 hr ago', u: true }, { n: 'Suresh Yadav', m: 'Plumbing work completed!', t: '3 hrs ago', u: false }].map(m => `<div class="d-flex align-items-center gap-3 p-3 border-bottom ${m.u ? 'bg-warning bg-opacity-10' : ''}">
            <div class="contractor-avatar" style="width:40px;height:40px;font-size:.9rem">${m.n.split(' ').map(w => w[0]).join('')}</div>
            <div class="flex-grow-1"><div class="fw-bold small">${m.n} ${m.u ? '<span class="badge bg-warning text-dark">New</span>' : ''}</div><small class="text-muted">${m.m}</small></div>
            <div class="d-flex flex-column align-items-end gap-2"><small class="text-muted">${m.t}</small><button class="btn btn-sm btn-outline-secondary py-0" style="font-size:.7rem" onclick="replyToMessage('${m.n}')"><i class="bi bi-reply"></i> Reply</button></div></div>`).join('')}</div>`;
}

function replyToMessage(name) {
    const msg = prompt(`Reply to ${name}:`);
    if(msg) alert(`Message sent to ${name}!`);
}

function contractorCardHTML(c) {
    const isFav = favourites.includes(c.id);
    return `<div class="col-lg-4 col-md-6 contractor-item" data-type="${c.type}">
        <div class="contractor-card card p-3" style="cursor:pointer" onclick="showContractorProfile(${c.id})">
            <div class="d-flex align-items-center gap-3 mb-3">
                <div class="contractor-avatar">${c.avatar}</div>
                <div class="flex-grow-1"><h6 class="fw-bold mb-0">${c.name}</h6><small class="text-muted">${c.type}</small></div>
                <span class="badge ${c.available ? 'badge-available' : 'badge-unavailable'}">${c.available ? 'Available' : 'Busy'}</span>
            </div>
            <div class="d-flex gap-3 text-muted small mb-3">
                <span><i class="bi bi-star-fill text-warning"></i> ${c.rating}</span>
                <span><i class="bi bi-briefcase"></i> ${c.experience}</span>
                <span><i class="bi bi-folder-check"></i> ${c.projects} jobs</span>
            </div>
            <div class="d-flex justify-content-between align-items-center">
                <span class="fw-bold text-warning">${c.price}</span>
                <div class="d-flex gap-2">
                    <button class="btn btn-sm ${isFav ? 'btn-danger' : 'btn-outline-secondary'}" title="Favourite" onclick="event.stopPropagation();toggleFav(${c.id})"><i class="bi bi-heart${isFav ? '-fill' : ''}"></i></button>
                    <button class="btn btn-sm btn-yellow" onclick="event.stopPropagation();showContractorProfile(${c.id})">View Profile</button>
                </div>
            </div>
        </div></div>`;
}

function toggleFav(id) {
    if (favourites.includes(id)) favourites = favourites.filter(f => f !== id);
    else favourites.push(id);
    localStorage.setItem('bb_favs', JSON.stringify(favourites));
    // Re-render current section
    const activeLink = document.querySelector('.sidebar .nav-link.active');
    if (activeLink) activeLink.click();
}

async function showContractorProfile(id) {
    let c;
    try { const r = await fetch('/api/contractors/' + id); c = await r.json(); } catch (e) { c = cachedContractors.find(x => x.id === id); }
    if (!c) return;
    // Remove existing modal
    document.getElementById('contractor-modal')?.remove();
    const isFav = favourites.includes(c.id);
    const modal = document.createElement('div');
    modal.id = 'contractor-modal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:20px';
    modal.onclick = e => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `<div class="card" style="max-width:560px;width:100%;max-height:90vh;overflow-y:auto;border-radius:20px" onclick="event.stopPropagation()">
        <div class="card-body p-4">
            <div class="d-flex justify-content-between mb-3"><h5 class="fw-bold mb-0">Contractor Profile</h5><button class="btn-close" onclick="document.getElementById('contractor-modal').remove()"></button></div>
            <div class="d-flex align-items-center gap-3 mb-3">
                <div class="contractor-avatar" style="width:70px;height:70px;font-size:1.5rem">${c.avatar}</div>
                <div><h4 class="fw-bold mb-0">${c.name}</h4><span class="text-muted">${c.type}</span><br><span class="badge ${c.available ? 'badge-available' : 'badge-unavailable'} mt-1">${c.available ? '✅ Available Now' : '❌ Currently Busy'}</span></div>
            </div>
            <p class="text-muted">${c.bio || ''}</p>
            <div class="row g-3 mb-3">
                <div class="col-3 text-center"><div class="fw-bold text-warning fs-5">${c.rating}</div><small class="text-muted">Rating</small></div>
                <div class="col-3 text-center"><div class="fw-bold fs-5">${c.experience}</div><small class="text-muted">Experience</small></div>
                <div class="col-3 text-center"><div class="fw-bold fs-5">${c.projects}</div><small class="text-muted">Projects</small></div>
                <div class="col-3 text-center"><div class="fw-bold fs-5">${c.reviews}</div><small class="text-muted">Reviews</small></div>
            </div>
            <h6 class="fw-bold mb-2">Skills</h6>
            <div class="d-flex flex-wrap gap-2 mb-3">${(c.skills || []).map(s => `<span class="badge bg-warning bg-opacity-10 text-warning">${s}</span>`).join('')}</div>
            <h6 class="fw-bold mb-2">Rate</h6><p class="text-warning fw-bold fs-5">${c.price}</p>
            <h6 class="fw-bold mb-2">Contact Details</h6>
            <div class="mb-3">
                <div class="small mb-1"><i class="bi bi-telephone me-2"></i>${c.phone || 'N/A'}</div>
                <div class="small mb-1"><i class="bi bi-envelope me-2"></i>${c.email || 'N/A'}</div>
                <div class="small"><i class="bi bi-geo-alt me-2"></i>${c.location || 'N/A'}</div>
            </div>
            <div class="d-flex gap-2">
                <a href="tel:${c.phone || ''}" class="btn btn-yellow flex-grow-1"><i class="bi bi-telephone me-2"></i>Call Now</a>
                <a href="mailto:${c.email || ''}" class="btn btn-outline-warning flex-grow-1"><i class="bi bi-envelope me-2"></i>Email</a>
                <button class="btn ${isFav ? 'btn-danger' : 'btn-outline-secondary'}" onclick="toggleFav(${c.id});document.getElementById('contractor-modal').remove()"><i class="bi bi-heart${isFav ? '-fill' : ''}"></i></button>
            </div>
        </div></div>`;
    document.body.appendChild(modal);
}

function filterByType(type, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.className = 'btn btn-sm btn-outline-secondary filter-btn');
    btn.className = 'btn btn-sm btn-yellow filter-btn';
    document.querySelectorAll('.contractor-item').forEach(el => {
        el.style.display = (type === 'All' || el.dataset.type === type) ? '' : 'none';
    });
}
function filterContractors() {
    const q = document.getElementById('search-contractor').value.toLowerCase();
    document.querySelectorAll('.contractor-item').forEach(el => {
        el.style.display = el.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
}

// ══════════════════════════════════════════════════════
// Contractor Dashboard
// ══════════════════════════════════════════════════════
let cachedMaterials = [], cachedLabourers = [];
async function renderContractorDash(root) {
    try { 
        const r1 = await fetch('/api/materials'); cachedMaterials = await r1.json(); 
        const r2 = await fetch('/api/labourers'); cachedLabourers = await r2.json(); 
        const r3 = await fetch('/api/projects'); const allProj = await r3.json();
        contractorProjects = allProj.filter(p => p.project_type === 'contractor');
    } catch (e) { }
    root.innerHTML = dashSidebar('contractor', 'overview') + `<div class="dash-content" id="dash-content"></div>`;
    sectionRenderers['contractor_overview'] = renderContractorOverview;
    sectionRenderers['contractor_materials'] = renderContractorMaterials;
    sectionRenderers['contractor_labourers'] = renderContractorLabourers;
    sectionRenderers['contractor_projects'] = renderContractorProjects;
    sectionRenderers['contractor_deliveries'] = renderContractorDeliveries;
    sectionRenderers['contractor_budget'] = renderContractorBudget;
    renderContractorOverview(document.getElementById('dash-content'));
}
function renderContractorOverview(el) {
    el.innerHTML = `<div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div><h4 class="fw-bold mb-1">Contractor Dashboard</h4><p class="text-muted mb-0">Manage your projects and resources</p></div>
        <div class="d-flex align-items-center gap-2"><span class="small fw-bold">Permanent Contractor</span>
            <label class="toggle-switch"><input type="checkbox" checked><span class="toggle-slider"></span></label></div>
    </div>
    <div class="row g-3 mb-4">${statCard('bi-folder', 'primary', 'Active Projects', '7', "switchSection('contractor', 'projects')")}${statCard('bi-people', 'success', 'Hired Labour', '23', "switchSection('contractor', 'labourers')")}${statCard('bi-cash-stack', 'warning', 'Budget', '₹18.5L', "switchSection('contractor', 'budget')")}${statCard('bi-truck', 'info', 'Deliveries', '4', "switchSection('contractor', 'deliveries')")}</div>
    <div class="row g-4"><div class="col-lg-6"><div class="dash-card card"><div class="card-header bg-transparent"><h6 class="fw-bold mb-0">Recent Materials</h6></div><div class="card-body p-0"><div class="table-responsive"><table class="table table-hover mb-0 small"><thead class="table-light"><tr><th>Material</th><th>Price</th><th>Status</th></tr></thead><tbody>${cachedMaterials.slice(0, 4).map(m => `<tr><td class="fw-bold">${m.name}</td><td class="text-warning">${m.price}</td><td><span class="stock-badge ${m.available ? 'stock-in' : 'stock-out'}">${m.available ? 'In Stock' : 'Out'}</span></td></tr>`).join('')}</tbody></table></div></div></div></div>
    <div class="col-lg-6"><div class="dash-card card"><div class="card-header bg-transparent"><h6 class="fw-bold mb-0">Available Labour</h6></div><div class="card-body">${cachedLabourers.slice(0, 3).map(l => `<div class="d-flex align-items-center gap-2 mb-2"><div class="contractor-avatar" style="width:32px;height:32px;font-size:.7rem">${l.avatar}</div><div class="flex-grow-1 small"><strong>${l.name}</strong> • ${l.skill}</div><span class="badge ${l.available ? 'bg-success' : 'bg-secondary'}">${l.available ? 'Free' : 'Busy'}</span></div>`).join('')}</div></div></div></div>`;
}
function renderContractorMaterials(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-box-seam me-2"></i>Order Materials</h4>
    <div class="dash-card card"><div class="card-header bg-transparent d-flex justify-content-between align-items-center"><h5 class="fw-bold mb-0">All Materials</h5><input type="text" class="form-control form-control-sm" style="max-width:250px" placeholder="Search materials..."></div>
    <div class="card-body bg-light"><div class="row g-4">
        ${cachedMaterials.map((m, i) => `
        <div class="col-md-4 col-lg-3">
            <div class="card h-100 border-0 shadow-sm" style="border-radius:12px;overflow:hidden;transition:transform .2s" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='none'">
                <div style="height:160px; background:url(${m.img}) center/cover"></div>
                <div class="card-body p-3 d-flex flex-column">
                    <span class="badge bg-secondary mb-2 align-self-start">${m.category}</span>
                    <h6 class="fw-bold mb-1">${m.name}</h6>
                    <small class="text-muted mb-2">${m.supplier} • ${m.stock} ${m.unit} in stock</small>
                    <div class="mt-auto d-flex justify-content-between align-items-center pt-3 border-top">
                        <span class="text-warning fw-bold fs-5">${m.price}</span>
                        <button class="btn btn-sm btn-yellow" onclick="startOrderFlow(${i})"><i class="bi bi-cart-plus me-1"></i>Order</button>
                    </div>
                </div>
            </div>
        </div>`).join('')}
    </div></div></div>`;
}

let orderState = { step: 1, material: null };
function startOrderFlow(index) {
    orderState.material = cachedMaterials[index];
    orderState.step = 1;
    renderOrderModal();
}
function renderOrderModal() {
    document.getElementById('order-modal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'order-modal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:20px';
    modal.onclick = e => { if (e.target === modal) modal.remove(); };

    let content = '';
    const m = orderState.material;

    if (orderState.step === 1) {
        content = `
            <h5 class="fw-bold mb-3">Order ${m.name}</h5>
            <p class="text-muted small">Supplier: ${m.supplier} | Price: ${m.price}</p>
            <div class="mb-3">
                <label class="form-label small fw-bold">Quantity Needed (${m.unit})</label>
                <input type="number" class="form-control" value="1" min="1" id="order-qty">
            </div>
            <div class="d-flex justify-content-end gap-2 mt-4">
                <button class="btn btn-outline-secondary" onclick="document.getElementById('order-modal').remove()">Cancel</button>
                <button class="btn btn-yellow" onclick="orderState.step=2; renderOrderModal()">Next: Suggestions <i class="bi bi-arrow-right"></i></button>
            </div>
        `;
    } else if (orderState.step === 2) {
        let suggestions = cachedMaterials.filter(x => x.category === m.category && x.id !== m.id).slice(0, 2);
        if (suggestions.length === 0) suggestions = cachedMaterials.filter(x => x.id !== m.id).slice(0, 2);
        content = `
            <h5 class="fw-bold mb-3">Frequently Bought Together</h5>
            <p class="text-muted small">AI Suggestion: Contractors buying ${m.category} also bought these similar items.</p>
            <div class="row g-2 mb-4">
                ${suggestions.map(s => `
                <div class="col-6">
                    <div class="border rounded overflow-hidden">
                        <div style="height:80px;background:url(${s.img}) center/cover"></div>
                        <div class="p-2 text-center">
                            <div class="small fw-bold text-truncate">${s.name}</div>
                            <div class="text-warning small">${s.price}</div>
                            <button class="btn btn-sm btn-outline-secondary w-100 mt-2 py-0" style="font-size:0.75rem">Add to Order</button>
                        </div>
                    </div>
                </div>`).join('')}
            </div>
            <div class="d-flex justify-content-between mt-4">
                <button class="btn btn-outline-secondary" onclick="orderState.step=1; renderOrderModal()"><i class="bi bi-arrow-left"></i> Back</button>
                <button class="btn btn-yellow" onclick="orderState.step=3; renderOrderModal()">Next: Delivery <i class="bi bi-arrow-right"></i></button>
            </div>
        `;
    } else if (orderState.step === 3) {
        content = `
            <h5 class="fw-bold mb-3">Delivery Details</h5>
            <div class="mb-3">
                <label class="form-label small fw-bold">Select Project Site</label>
                <select class="form-select">
                    <option>Sunrise Apartments, Andheri</option>
                    <option>Green Valley Villa, Powai</option>
                    <option>Metro Station, BKC</option>
                    <option>Custom Address...</option>
                </select>
            </div>
            <div class="mb-3">
                <label class="form-label small fw-bold">Delivery Notes</label>
                <textarea class="form-control" rows="2" placeholder="Instructions for the driver..."></textarea>
            </div>
            <div class="d-flex justify-content-between mt-4">
                <button class="btn btn-outline-secondary" onclick="orderState.step=2; renderOrderModal()"><i class="bi bi-arrow-left"></i> Back</button>
                <button class="btn btn-yellow" onclick="orderState.step=4; renderOrderModal()">Proceed to Payment <i class="bi bi-arrow-right"></i></button>
            </div>
        `;
    } else if (orderState.step === 4) {
        content = `
            <h5 class="fw-bold mb-3 text-center">Payment</h5>
            <p class="text-center text-muted small mb-4">Scan QR to pay supplier directly via UPI.</p>
            <div class="d-flex justify-content-center mb-4">
                <div class="bg-white p-3 rounded shadow-sm">
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=viavs@upi&pn=Supplier&am=0" alt="UPI QR" width="150">
                </div>
            </div>
            <div class="d-flex justify-content-between mt-4">
                <button class="btn btn-outline-secondary" onclick="orderState.step=3; renderOrderModal()"><i class="bi bi-arrow-left"></i> Back</button>
                <button class="btn btn-success" onclick="document.getElementById('order-modal').remove(); alert('Order Placed Successfully!');"><i class="bi bi-check-circle me-1"></i>Confirm Order</button>
            </div>
        `;
    }

    modal.innerHTML = `<div class="card" style="max-width:500px;width:100%;border-radius:15px" onclick="event.stopPropagation()">
        <div class="card-body p-4">${content}</div></div>`;
    document.body.appendChild(modal);
}
function renderContractorLabourers(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-people me-2"></i>Available Labourers</h4>
    <div class="row g-3">${cachedLabourers.map((l, i) => `<div class="col-md-4"><div class="dash-card card p-3"><div class="d-flex align-items-center gap-3">
        <div class="contractor-avatar">${l.avatar}</div><div class="flex-grow-1"><h6 class="fw-bold mb-0 small">${l.name}</h6><small class="text-muted">${l.skill} • ${l.experience}</small><br><small><i class="bi bi-star-fill text-warning"></i> ${l.rating} • ${l.daily_rate}/day</small></div>
        <div class="d-flex flex-column gap-1">
            <button class="btn btn-sm ${l.available ? 'btn-yellow' : 'btn-secondary'}" ${l.available ? `onclick="startHireFlow(${i})"` : 'disabled'}>${l.available ? 'Hire' : 'Busy'}</button>
            ${!l.available ? `<button class="btn btn-sm btn-outline-warning mt-1 py-0" onclick="alert('Rate this labourer!')" style="font-size:0.7rem"><i class="bi bi-star"></i> Rate</button>` : ''}
        </div>
        </div></div></div>`).join('')}</div>`;
}

let hireState = { labourer: null };
function startHireFlow(index) {
    hireState.labourer = cachedLabourers[index];
    renderHireModal();
}

function renderHireModal() {
    let modal = document.getElementById('hire-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'hire-modal';
        modal.className = 'position-fixed inset-0 d-flex align-items-center justify-content-center';
        modal.style = 'top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.6);z-index:99999;';
        modal.onclick = () => modal.remove();
    }

    const l = hireState.labourer;
    const phone = "+91 9" + Math.floor(Math.random() * 900000000 + 100000000); // Mock phone

    const content = `
        <div class="d-flex justify-content-between align-items-start mb-3">
            <h5 class="fw-bold mb-0">Labourer Profile</h5>
            <button type="button" class="btn-close" onclick="document.getElementById('hire-modal').remove()"></button>
        </div>
        
        <div class="text-center mb-4">
            <div class="contractor-avatar mx-auto mb-2" style="width:80px;height:80px;font-size:1.8rem">${l.avatar}</div>
            <h4 class="fw-bold mb-0">${l.name}</h4>
            <p class="text-muted mb-1">${l.skill} • ${l.experience}</p>
            <div>
                <i class="bi bi-star-fill text-warning"></i> ${l.rating} (from ${l.jobs} jobs)
            </div>
        </div>
        
        <div class="bg-light rounded p-3 mb-4 text-start">
            <div class="row g-2">
                <div class="col-6"><small class="text-muted">Daily Rate</small><div class="fw-bold text-dark">${l.daily_rate}/day</div></div>
                <div class="col-6"><small class="text-muted">Contact</small><div class="fw-bold text-dark">${phone}</div></div>
                <div class="col-6"><small class="text-muted">ID Verification</small><div class="fw-bold text-success"><i class="bi bi-check-circle-fill"></i> Verified Aadhaar</div></div>
                <div class="col-6"><small class="text-muted">Availability</small><div class="fw-bold text-success">Available Now</div></div>
            </div>
        </div>
        
        <div class="text-start mb-4">
            <h6 class="fw-bold">Resume & Past Work</h6>
            <div class="border-start border-3 border-secondary ps-3 mt-2">
                <h6 class="fw-bold mb-1 small">Lead ${l.skill} at Construction Co.</h6>
                <p class="small text-muted mb-0">Worked on 50+ residential sites in the last 2 years. Rated 5 stars for punctuality.</p>
            </div>
        </div>
        
        <div class="d-flex justify-content-between mt-2">
            <button class="btn btn-outline-secondary" onclick="document.getElementById('hire-modal').remove()">Cancel</button>
            <button class="btn btn-yellow" onclick="document.getElementById('hire-modal').remove(); alert('Successfully hired ${l.name}!');"><i class="bi bi-person-check me-1"></i>Confirm Hire</button>
        </div>
    `;

    modal.innerHTML = `<div class="card" style="max-width:400px;width:100%;border-radius:15px" onclick="event.stopPropagation()">
        <div class="card-body p-4 text-center">${content}</div></div>`;
    document.body.appendChild(modal);
}
let contractorProjects = [];

function renderContractorProjects(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-folder me-2"></i>Project Management</h4>
    <button class="btn btn-yellow mb-3" onclick="addNewProject()"><i class="bi bi-plus-lg me-1"></i>Add New Project</button>
    <div class="row g-3">${contractorProjects.map((pr, i) => `<div class="col-md-4"><div class="dash-card card p-3"><h6 class="fw-bold">${pr.title}</h6><div class="progress mb-2" style="height:8px"><div class="progress-bar bg-${pr.color_class}" style="width:${pr.progress}%"></div></div><div class="d-flex justify-content-between small text-muted"><span>${pr.progress}%</span><span>${pr.workers}</span></div><div class="d-flex justify-content-between align-items-center mt-3"><span class="badge bg-${pr.color_class}">${pr.status}</span><button class="btn btn-sm btn-outline-secondary" onclick="updateProjectProgress(${i})"><i class="bi bi-pencil"></i> Update</button></div></div></div>`).join('')}</div>`;
}

async function addNewProject() {
    const name = prompt("Enter Project Name:");
    if (!name) return;
    const workers = prompt("How many workers are assigned?");
    
    try {
        await fetch('/api/projects', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ title: name, workers: (workers || 0) + ' workers', project_type: 'contractor' })
        });
        const r = await fetch('/api/projects');
        const allProj = await r.json();
        contractorProjects = allProj.filter(p => p.project_type === 'contractor');
        renderContractorProjects(document.getElementById('dash-content'));
    } catch(e) { console.error(e); }
}

async function updateProjectProgress(index) {
    const pr = contractorProjects[index];
    const val = prompt(`Update progress percentage for ${pr.title} (0-100):`, pr.progress);
    if(val && !isNaN(val)) {
        let p = parseInt(val);
        let s = 'Completed', c = 'secondary';
        if (p < 30) { s = 'Planning'; c = 'warning'; }
        else if (p < 80) { s = 'Active'; c = 'primary'; }
        else if (p < 100) { s = 'Finishing'; c = 'success'; }
        else { p = 100; }
        
        try {
            await fetch('/api/projects/' + pr.id, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ progress: p, status: s, color_class: c })
            });
            pr.progress = p;
            pr.status = s;
            pr.color_class = c;
            renderContractorProjects(document.getElementById('dash-content'));
        } catch(e) { console.error(e); }
    }
}
function renderContractorDeliveries(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-truck me-2"></i>Placed Orders & Tracking</h4>
    <div class="row g-4">
        <div class="col-lg-6">
            <div class="dash-card card h-100">
                <div class="card-header bg-transparent"><h6 class="fw-bold mb-0">Placed Orders</h6></div>
                <div class="card-body p-0">
                    <div class="table-responsive">
                        <table class="table table-hover mb-0 small">
                            <thead class="table-light"><tr><th>Material</th><th>Qty</th><th>Status</th><th>Action</th></tr></thead>
                            <tbody>
                                <tr><td>Portland Cement</td><td>50 bags</td><td><span class="badge bg-success">Delivered</span></td><td><button class="btn btn-sm btn-outline-warning py-0" onclick="alert('Rate this material!')"><i class="bi bi-star"></i> Rate</button></td></tr>
                                <tr><td>TMT Steel Bars</td><td>200 kg</td><td><span class="badge bg-info">Dispatched</span></td><td><button class="btn btn-sm btn-outline-secondary py-0" disabled>Track</button></td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-lg-6">
            <div class="dash-card card h-100">
                <div class="card-header bg-transparent"><h6 class="fw-bold mb-0">Live Delivery Tracking</h6></div>
                <div class="card-body">
                    ${[{ m: 'TMT Steel 200kg', s: 'Out for Delivery', c: 'primary', d: 'Arriving today at 2:00 PM' }, { m: 'River Sand 100 cft', s: 'Pending', c: 'secondary', d: 'Awaiting confirmation' }].map(d => `<div class="d-flex justify-content-between align-items-center py-3 border-bottom"><div><div class="fw-bold small">${d.m}</div><small class="text-muted">${d.d}</small></div><span class="badge bg-${d.c}">${d.s}</span></div>`).join('')}
                </div>
            </div>
        </div>
    </div>`;
}
function renderContractorBudget(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-cash-stack me-2"></i>Budget Management</h4>
    <div class="row g-3 mb-4">${statCard('bi-wallet2', 'success', 'Total Budget', '₹25L')}${statCard('bi-cash', 'warning', 'Spent', '₹18.5L')}${statCard('bi-piggy-bank', 'info', 'Remaining', '₹6.5L')}${statCard('bi-graph-down', 'danger', 'Overdue', '₹1.2L')}</div>
    <div class="dash-card card"><div class="card-header bg-transparent"><h6 class="fw-bold mb-0">Expense Breakdown</h6></div><div class="card-body">${[{ c: 'Materials', a: '₹8.5L', p: 46 }, { c: 'Labour', a: '₹5.2L', p: 28 }, { c: 'Equipment', a: '₹2.8L', p: 15 }, { c: 'Transport', a: '₹2.0L', p: 11 }].map(e => `<div class="mb-3"><div class="d-flex justify-content-between mb-1"><span class="small fw-bold">${e.c}</span><span class="small text-muted">${e.a} (${e.p}%)</span></div><div class="progress" style="height:8px"><div class="progress-bar bg-warning" style="width:${e.p}%"></div></div></div>`).join('')}</div></div>`;
}

// ══════════════════════════════════════════════════════
// Supplier Dashboard
// ══════════════════════════════════════════════════════
async function renderSupplierDash(root) {
    try { const r = await fetch('/api/materials'); cachedMaterials = await r.json(); } catch (e) { }
    root.innerHTML = dashSidebar('supplier', 'overview') + `<div class="dash-content" id="dash-content"></div>`;
    sectionRenderers['supplier_overview'] = renderSupplierOverview;
    sectionRenderers['supplier_materials'] = renderSupplierMaterials;
    sectionRenderers['supplier_orders'] = renderSupplierOrders;
    sectionRenderers['supplier_delivery'] = renderSupplierDelivery;
    sectionRenderers['supplier_analytics'] = renderSupplierAnalytics;
    renderSupplierOverview(document.getElementById('dash-content'));
}
function renderSupplierOverview(el) {
    el.innerHTML = `<h4 class="fw-bold mb-1">Supplier Dashboard</h4><p class="text-muted mb-4">Manage your materials and orders</p>
    <div class="row g-3 mb-4">${statCard('bi-box-seam', 'primary', 'Total Materials', cachedMaterials.length, "switchSection('supplier', 'materials')")}${statCard('bi-cart-check', 'success', 'Orders Today', '18', "switchSection('supplier', 'orders')")}${statCard('bi-cash-stack', 'warning', 'Revenue', '₹2.4L', "switchSection('supplier', 'analytics')")}${statCard('bi-people', 'info', 'Customers', '142', "")}</div>
    <div class="row g-4"><div class="col-lg-8"><div class="dash-card card"><div class="card-header bg-transparent"><h5 class="fw-bold mb-0">My Materials</h5></div>
    <div class="card-body"><div class="row g-3">${cachedMaterials.slice(0, 4).map(m => `<div class="col-md-6"><div class="border rounded-3 p-3"><div class="d-flex justify-content-between mb-2"><h6 class="fw-bold mb-0">${m.name}</h6><span class="stock-badge ${m.available ? 'stock-in' : 'stock-out'}">${m.available ? 'In Stock' : 'Out'}</span></div><div class="small text-muted">${m.category} • <strong class="text-dark">Qty in stock:</strong> ${m.stock.toLocaleString()} ${m.unit}</div><div class="fw-bold text-warning mt-1">${m.price}</div></div></div>`).join('')}</div></div></div></div>
    <div class="col-lg-4"><div class="dash-card card"><div class="card-header bg-transparent"><h5 class="fw-bold mb-0">Recent Orders</h5></div><div class="card-body">${[{ c: 'Rajesh K.', m: 'Cement x50', s: 'Pending', cl: 'warning' }, { c: 'Priya S.', m: 'Steel x200kg', s: 'Shipped', cl: 'info' }, { c: 'Amit P.', m: 'Tiles x100', s: 'Delivered', cl: 'success' }].map(o => `<div class="d-flex justify-content-between align-items-center py-2 border-bottom"><div><div class="fw-bold small">${o.c}</div><small class="text-muted">${o.m}</small></div><span class="badge bg-${o.cl}">${o.s}</span></div>`).join('')}</div></div></div></div>`;
}
function renderSupplierMaterials(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-box-seam me-2"></i>My Materials</h4><button class="btn btn-yellow mb-3" onclick="showAddMaterialModal()"><i class="bi bi-plus-lg me-1"></i>Add Material</button>
    <div class="row g-3" id="supplier-materials-grid">${cachedMaterials.map(m => `<div class="col-md-6"><div class="dash-card card p-3"><div class="d-flex justify-content-between mb-2"><h6 class="fw-bold mb-0">${m.name}</h6><span class="stock-badge ${m.available ? 'stock-in' : 'stock-out'}">${m.available ? 'In Stock' : 'Out'}</span></div><div class="small text-muted mb-2">${m.category} • <strong class="text-dark">Qty in stock:</strong> ${m.stock.toLocaleString()} ${m.unit}</div><div class="d-flex justify-content-between align-items-center"><span class="fw-bold text-warning">${m.price}</span><div class="d-flex align-items-center gap-2"><small class="text-muted">Delivery</small><label class="toggle-switch" style="transform:scale(.8)"><input type="checkbox" ${m.delivery ? 'checked' : ''}><span class="toggle-slider"></span></label></div></div><div class="d-flex gap-2 mt-2"><button class="btn btn-sm btn-outline-secondary flex-grow-1"><i class="bi bi-pencil"></i> Edit Quantity</button><button class="btn btn-sm btn-outline-danger"><i class="bi bi-trash"></i></button></div></div></div>`).join('')}</div>`;
}

async function showAddMaterialModal() {
    const name = prompt("Enter Material Name:");
    if (!name) return;
    const category = prompt("Enter Category (e.g. Cement, Tiles):");
    const price = prompt("Enter Price (e.g. ₹400/bag):");
    const stock = prompt("Enter Stock Quantity:");

    if (name && price) {
        const payload = {
            name, category, price, stock: parseInt(stock) || 100, unit: "units", supplier: currentUser?.name || 'Supplier'
        };
        try {
            const r = await fetch('/api/materials', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const newMat = await r.json();
            cachedMaterials.push(newMat);
            alert("Material added successfully!");
            renderSupplierMaterials(document.getElementById('dash-content'));
        } catch(e) {
            console.error(e);
            alert("Failed to add material.");
        }
    }
}
function renderSupplierOrders(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-cart me-2"></i>Orders</h4>
    <div class="dash-card card"><div class="card-body p-0"><div class="table-responsive"><table class="table table-hover mb-0"><thead class="table-light"><tr><th>Order</th><th>Customer</th><th>Material</th><th>Amount</th><th>Status</th></tr></thead><tbody>${[{ id: '#1042', c: 'Rajesh K.', m: 'Cement x50', a: '₹19,000', s: 'Pending', cl: 'warning' }, { id: '#1041', c: 'Priya S.', m: 'Steel x200kg', a: '₹12,400', s: 'Shipped', cl: 'info' }, { id: '#1040', c: 'Amit P.', m: 'Tiles x100', a: '₹4,500', s: 'Delivered', cl: 'success' }].map(o => `<tr><td class="fw-bold">${o.id}</td><td>${o.c}</td><td>${o.m}</td><td class="text-warning fw-bold">${o.a}</td><td><span class="badge bg-${o.cl}">${o.s}</span></td></tr>`).join('')}</tbody></table></div></div></div>`;
}
function renderSupplierDelivery(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-truck me-2"></i>Delivery</h4>
    <div class="dash-card card"><div class="card-body">${[{ o: '#1042', d: '→ Andheri', s: 'Dispatched', c: 'info' }, { o: '#1041', d: '→ Bandra', s: 'In Transit', c: 'primary' }, { o: '#1040', d: '→ Thane', s: 'Delivered', c: 'success' }].map(d => `<div class="d-flex justify-content-between align-items-center py-3 border-bottom"><div class="fw-bold small">${d.o} ${d.d}</div><span class="badge bg-${d.c}">${d.s}</span></div>`).join('')}</div></div>`;
}
function renderSupplierAnalytics(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-graph-up me-2"></i>Analytics</h4>
    <div class="row g-3 mb-4">${statCard('bi-cash-stack', 'success', 'Revenue', '₹2.4L')}${statCard('bi-cart', 'primary', 'Orders', '186')}${statCard('bi-people', 'info', 'Customers', '142')}${statCard('bi-arrow-up', 'warning', 'Growth', '23%')}</div>
    <div class="dash-card card"><div class="card-header bg-transparent"><h6 class="fw-bold mb-0">Top Selling</h6></div><div class="card-body">${[{ n: 'Portland Cement', p: 35 }, { n: 'TMT Steel', p: 23 }, { n: 'Red Bricks', p: 20 }, { n: 'Tiles', p: 12 }].map(t => `<div class="mb-3"><div class="d-flex justify-content-between mb-1"><span class="small fw-bold">${t.n}</span><span class="small text-muted">${t.p}%</span></div><div class="progress" style="height:8px"><div class="progress-bar bg-warning" style="width:${t.p * 2.5}%"></div></div></div>`).join('')}</div></div>`;
}

// ══════════════════════════════════════════════════════
// Labourer Dashboard
// ══════════════════════════════════════════════════════
function renderLabourerDash(root) {
    root.innerHTML = dashSidebar('labourer', 'overview') + `<div class="dash-content" id="dash-content"></div>`;
    sectionRenderers['labourer_overview'] = renderLabourerOverview;
    sectionRenderers['labourer_jobs'] = renderLabourerJobs;
    sectionRenderers['labourer_profile'] = renderLabourerProfile;
    sectionRenderers['labourer_earnings'] = renderLabourerEarnings;
    renderLabourerOverview(document.getElementById('dash-content'));
}

let labourerJobs = [
    { t: 'Mason Work', loc: 'Andheri', pay: '₹750/day', dur: '15 days', by: 'Rajesh Constructions', status: 'new' }, 
    { t: 'Painting', loc: 'Bandra', pay: '₹600/day', dur: '7 days', by: 'HomeStyle', status: 'new' }, 
    { t: 'Electrical', loc: 'Thane', pay: '₹900/day', dur: '10 days', by: 'PowerBuild', status: 'viewed' }
];
function renderLabourerOverview(el) {
    el.innerHTML = `<div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div><h4 class="fw-bold mb-1">Welcome, ${currentUser?.name || 'Worker'}! 🔨</h4><p class="text-muted mb-0">Your work overview</p></div>
        <div class="d-flex align-items-center gap-2"><span class="small fw-bold">Available</span><label class="toggle-switch"><input type="checkbox" checked><span class="toggle-slider"></span></label></div></div>
    <div class="row g-3 mb-4">${statCard('bi-briefcase', 'primary', 'Jobs Done', '156', "switchSection('labourer', 'jobs')")}${statCard('bi-star-fill', 'warning', 'Rating', '4.8', "switchSection('labourer', 'profile')")}${statCard('bi-wallet2', 'success', 'Earnings', '₹45,200', "switchSection('labourer', 'earnings')")}${statCard('bi-bell', 'info', 'New Offers', labourerJobs.filter(j=>j.status==='new').length, "switchSection('labourer', 'jobs')")}</div>
    <div class="row g-4"><div class="col-lg-8"><div class="dash-card card"><div class="card-header bg-transparent"><h5 class="fw-bold mb-0"><i class="bi bi-bell me-2"></i>Recent Jobs</h5></div><div class="card-body">${labourerJobs.filter(j => j.status === 'new' || j.status === 'viewed').slice(0, 3).map((j) => { const idx = labourerJobs.indexOf(j); return `<div class="border rounded-3 p-3 mb-3 border-warning"><div class="d-flex justify-content-between mb-2"><h6 class="fw-bold mb-0">${j.t} ${j.status === 'new' ? '<span class="badge bg-warning text-dark">New</span>' : ''}</h6><span class="fw-bold text-warning">${j.pay}</span></div><div class="d-flex gap-2"><button class="btn btn-sm btn-yellow" onclick="handleJobOffer(${idx}, true)">Accept</button><button class="btn btn-sm btn-outline-danger" onclick="handleJobOffer(${idx}, false)">Reject</button></div></div>`; }).join('') || '<div class="text-center text-muted p-3">No pending job offers.</div>'}</div></div></div>
    <div class="col-lg-4"><div class="dash-card card text-center p-4"><div class="contractor-avatar mx-auto mb-3" style="width:80px;height:80px;font-size:1.8rem">${(currentUser?.name || 'U')[0]}</div><h5 class="fw-bold">${currentUser?.name || 'Worker'}</h5><p class="text-muted small">Mason • 12 yrs</p><div class="d-flex justify-content-center gap-1 mb-3">${'<i class="bi bi-star-fill text-warning"></i>'.repeat(5)}</div></div></div></div>`;
}
function renderLabourerJobs(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-bell me-2"></i>Job Offers</h4>
    <div id="labour-jobs-list">
    ${labourerJobs.map((j,i) => `<div class="dash-card card p-3 mb-3 ${j.status==='new' ? 'border-start border-warning border-3' : ''}" id="job-offer-${i}"><div class="d-flex justify-content-between mb-2"><h6 class="fw-bold mb-0">${j.t} ${j.status==='new' ? '<span class="badge bg-warning text-dark">New</span>' : ''}</h6><span class="fw-bold text-warning">${j.pay}</span></div><div class="small text-muted mb-2"><i class="bi bi-geo-alt me-1"></i>${j.loc} • ${j.dur} • ${j.by}</div><div class="d-flex gap-2">${j.status==='new' || j.status==='viewed' ? `<button class="btn btn-sm btn-yellow" onclick="handleJobOffer(${i}, true)">Accept</button><button class="btn btn-sm btn-outline-danger" onclick="handleJobOffer(${i}, false)">Reject</button>` : `<span class="badge ${j.status==='accepted' ? 'bg-success' : 'bg-danger'} text-white text-capitalize">${j.status}</span>`}</div></div>`).join('')}
    </div>`;
}

function handleJobOffer(idx, isAccept) {
    labourerJobs[idx].status = isAccept ? 'accepted' : 'rejected';
    alert(`You have ${isAccept ? 'accepted' : 'rejected'} the job offer for: ${labourerJobs[idx].t}`);
    
    // Re-render depending on what is active
    const activeSection = document.querySelector('.sidebar .nav-link.active')?.getAttribute('onclick') || '';
    if (activeSection.includes("'overview'")) renderLabourerOverview(document.getElementById('dash-content'));
    else if (activeSection.includes("'jobs'")) renderLabourerJobs(document.getElementById('dash-content'));
}
let labourerProfile = {
    skills: ['Mason', 'Painter', 'Helper'],
    stats: [
        { l: 'Total Experience', v: '12 years' }, 
        { l: 'Jobs Completed', v: '156' }, 
        { l: 'Daily Rate', v: '₹650/day' }, 
        { l: 'ID Verified', v: '✅ Yes' }
    ],
    experience: [
        {
            title: 'Lead Mason at Sunrise Villa',
            company: 'Rajesh Constructions',
            date: 'Jan 2025 - Mar 2026',
            desc: 'Completed full exterior masonry and interior plastering for a 3-story residential villa.'
        }
    ]
};

function renderLabourerProfile(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-person-badge me-2"></i>My Profile & Resume</h4>
    <div class="row g-4"><div class="col-md-4"><div class="dash-card card text-center p-4"><div class="contractor-avatar mx-auto mb-3" style="width:100px;height:100px;font-size:2.2rem">${(currentUser?.name || 'U')[0]}</div><h4 class="fw-bold">${currentUser?.name || 'Worker'}</h4><p class="text-muted">Mason</p><button class="btn btn-yellow btn-sm w-100" onclick="editLabourerProfile()"><i class="bi bi-pencil me-1"></i>Edit Daily Rate</button></div></div>
    <div class="col-md-8"><div class="dash-card card p-4"><h5 class="fw-bold mb-3">Skills</h5><div class="d-flex flex-wrap gap-2 mb-3">${labourerProfile.skills.map(s => `<span class="badge bg-secondary px-3 py-2">${s}</span>`).join('')} <button class="btn btn-sm btn-outline-secondary py-0 px-2" style="border-radius:15px; font-size:1.2rem" onclick="addLabourerSkill()">+</button></div>
    <div class="row g-3 border-bottom pb-4 mb-4">${labourerProfile.stats.map(i => `<div class="col-6"><div class="small text-muted">${i.l}</div><div class="fw-bold">${i.v}</div></div>`).join('')}</div>
    
    <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold mb-0">Work Experience & Resume</h5>
        <button class="btn btn-sm btn-outline-secondary" onclick="addWorkExperience()"><i class="bi bi-plus-lg"></i> Add Work</button>
    </div>
    <div id="experience-list">
        ${labourerProfile.experience.map(e => `
        <div class="mb-3 border-start border-3 border-secondary ps-3">
            <h6 class="fw-bold mb-1">${e.title}</h6>
            <small class="text-muted">${e.company} • ${e.date}</small>
            <p class="small mt-1 mb-0">${e.desc}</p>
        </div>`).join('')}
    </div>
    </div></div></div>`;
}

function addWorkExperience() {
    const title = prompt("Enter Job Title (e.g. Lead Painter):");
    if (!title) return;
    const company = prompt("Enter Contractor/Company Name:");
    const desc = prompt("Describe the work you completed:");
    if (title && company) {
        labourerProfile.experience.unshift({
            title: title,
            company: company,
            date: 'Added Just Now',
            desc: desc || ''
        });
        renderLabourerProfile(document.getElementById('dash-content'));
    }
}

function addLabourerSkill() {
    const skill = prompt("Enter new skill:");
    if(skill) {
        labourerProfile.skills.push(skill);
        renderLabourerProfile(document.getElementById('dash-content'));
    }
}

function editLabourerProfile() {
    const rate = prompt("Enter your new daily rate (e.g. ₹700/day):", labourerProfile.stats[2].v);
    if(rate) {
        labourerProfile.stats[2].v = rate;
        renderLabourerProfile(document.getElementById('dash-content'));
    }
}
function renderLabourerEarnings(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-wallet2 me-2"></i>Earnings</h4>
    <div class="row g-3 mb-4">${statCard('bi-wallet2', 'success', 'This Month', '₹21,000')}${statCard('bi-cash', 'primary', 'Last Month', '₹28,500')}${statCard('bi-graph-up', 'warning', 'Total', '₹3,45,000')}${statCard('bi-calendar', 'info', 'Days Worked', '18')}</div>
    <div class="dash-card card"><div class="card-header bg-transparent"><h6 class="fw-bold mb-0">Weekly</h6></div><div class="card-body">${[{ w: 'Week 1', a: '₹5,400' }, { w: 'Week 2', a: '₹7,200' }, { w: 'Week 3', a: '₹4,800' }, { w: 'This Week', a: '₹3,600' }].map(e => `<div class="d-flex justify-content-between py-2 border-bottom"><span class="small">${e.w}</span><span class="small fw-bold">${e.a}</span></div>`).join('')}<div class="d-flex justify-content-between py-2 mt-1"><span class="fw-bold">Total</span><span class="fw-bold text-warning">₹21,000</span></div></div></div>`;
}

// ══════════════════════════════════════════════════════
// Admin Dashboard
// ══════════════════════════════════════════════════════
function renderAdminDash(root) {
    root.innerHTML = dashSidebar('admin', 'overview') + `<div class="dash-content" id="dash-content"></div>`;
    sectionRenderers['admin_overview'] = renderAdminOverview;
    sectionRenderers['admin_users'] = renderAdminUsers;
    sectionRenderers['admin_verify'] = renderAdminVerify;
    sectionRenderers['admin_analytics'] = renderAdminAnalytics;
    sectionRenderers['admin_complaints'] = renderAdminComplaints;
    renderAdminOverview(document.getElementById('dash-content'));
}
function renderAdminOverview(el) {
    el.innerHTML = `<h4 class="fw-bold mb-1">Admin Panel</h4><p class="text-muted mb-4">Platform overview</p>
    <div class="row g-3 mb-4">${statCard('bi-people', 'primary', 'Users', '15,340', "switchSection('admin', 'users')")}${statCard('bi-tools', 'warning', 'Contractors', '2,840', "switchSection('admin', 'users')")}${statCard('bi-box-seam', 'success', 'Suppliers', '620', "switchSection('admin', 'users')")}${statCard('bi-cash-stack', 'danger', 'Revenue', '₹1.2Cr', "switchSection('admin', 'analytics')")}</div>
    <div class="row g-4"><div class="col-lg-8"><div class="dash-card card"><div class="card-header bg-transparent"><h5 class="fw-bold mb-0">Recent Activity</h5></div><div class="card-body">${[{ a: 'New contractor registered', t: '2 min ago', c: 'success' }, { a: 'Complaint filed', t: '15 min ago', c: 'danger' }, { a: 'Supplier verified', t: '1 hr ago', c: 'info' }].map(a => `<div class="d-flex align-items-center gap-3 py-2 border-bottom"><span class="badge bg-${a.c}" style="width:8px;height:8px;border-radius:50%;padding:0"></span><div class="flex-grow-1 small">${a.a}</div><small class="text-muted">${a.t}</small></div>`).join('')}</div></div></div>
    <div class="col-lg-4"><div class="dash-card card p-3"><h6 class="fw-bold mb-3">Verification Queue</h6>${[{ n: 'Contractors', v: 12, c: 'warning' }, { n: 'Suppliers', v: 5, c: 'info' }, { n: 'ID Checks', v: 28, c: 'primary' }].map(q => `<div class="d-flex justify-content-between py-2 border-bottom"><span class="small">${q.n}</span><span class="badge bg-${q.c}">${q.v}</span></div>`).join('')}</div></div></div>`;
}
function renderAdminUsers(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-people me-2"></i>Users</h4>
    <div class="dash-card card"><div class="card-body p-0"><div class="table-responsive"><table class="table table-hover mb-0"><thead class="table-light"><tr><th>User</th><th>Role</th><th>Status</th><th>Joined</th><th>Action</th></tr></thead><tbody>${[{ n: 'Rajesh Kumar', r: 'Contractor', s: 'Verified', d: 'Jan 2026' }, { n: 'Priya Sharma', r: 'Consumer', s: 'Active', d: 'Feb 2026' }, { n: 'SteelMart', r: 'Supplier', s: 'Pending', d: 'Mar 2026' }, { n: 'Ramu Kaka', r: 'Labourer', s: 'Verified', d: 'Dec 2025' }, { n: 'Deepa Nair', r: 'Contractor', s: 'Flagged', d: 'Apr 2026' }].map(u => `<tr><td class="fw-bold">${u.n}</td><td><span class="badge bg-secondary">${u.r}</span></td><td><span class="badge bg-${u.s === 'Verified' ? 'success' : u.s === 'Active' ? 'primary' : u.s === 'Pending' ? 'warning' : 'danger'}">${u.s}</span></td><td class="small text-muted">${u.d}</td><td><button class="btn btn-sm btn-outline-primary me-1"><i class="bi bi-eye"></i></button><button class="btn btn-sm btn-outline-danger"><i class="bi bi-ban"></i></button></td></tr>`).join('')}</tbody></table></div></div></div>`;
}
function renderAdminVerify(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-shield-check me-2"></i>Verification</h4>
    <div class="row g-3">${[{ n: 'Vikram Singh', r: 'Contractor', d: 'May 12' }, { n: 'MaterialWorld', r: 'Supplier', d: 'May 11' }, { n: 'Ashok Mistri', r: 'Labourer', d: 'May 10' }].map(v => `<div class="col-md-6"><div class="dash-card card p-3"><div class="d-flex justify-content-between mb-2"><h6 class="fw-bold mb-0">${v.n}</h6><span class="badge bg-warning">Pending</span></div><div class="small text-muted mb-2">${v.r} • Applied ${v.d}</div><div class="d-flex gap-2"><button class="btn btn-sm btn-success"><i class="bi bi-check-lg me-1"></i>Approve</button><button class="btn btn-sm btn-outline-danger"><i class="bi bi-x-lg me-1"></i>Reject</button></div></div></div>`).join('')}</div>`;
}
function renderAdminAnalytics(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-graph-up me-2"></i>Analytics</h4>
    <div class="row g-3 mb-4">${statCard('bi-people', 'primary', 'Users', '15,340')}${statCard('bi-graph-up', 'success', 'Growth', '12%')}${statCard('bi-cash-stack', 'warning', 'Revenue', '₹1.2Cr')}${statCard('bi-activity', 'info', 'Sessions', '1,245')}</div>
    <div class="dash-card card"><div class="card-header bg-transparent"><h6 class="fw-bold mb-0">Platform Health</h6></div><div class="card-body">${[{ n: 'Uptime', v: '99.9%' }, { n: 'Response', v: '120ms' }, { n: 'API Calls', v: '45.2K' }, { n: 'Error Rate', v: '0.02%' }].map(p => `<div class="d-flex justify-content-between py-2 border-bottom"><span class="small text-muted">${p.n}</span><span class="small fw-bold">${p.v}</span></div>`).join('')}</div></div>`;
}
function renderAdminComplaints(el) {
    el.innerHTML = `<h4 class="fw-bold mb-4"><i class="bi bi-exclamation-triangle me-2"></i>Complaints</h4>
    <div class="dash-card card"><div class="card-body">${[{ t: 'Payment dispute', by: 'Consumer #1234', s: 'Open', c: 'danger' }, { t: 'Fake profile', by: 'Contractor #567', s: 'Under Review', c: 'warning' }, { t: 'Delivery issue', by: 'Supplier #890', s: 'Resolved', c: 'success' }].map(c => `<div class="d-flex justify-content-between align-items-center py-3 border-bottom"><div><div class="fw-bold small">${c.t}</div><small class="text-muted">by ${c.by}</small></div><span class="badge bg-${c.c}">${c.s}</span></div>`).join('')}</div></div>`;
}

