from flask import Flask, render_template, jsonify, request, session
from flask_session import Session
from duckduckgo_search import DDGS
import sqlite3
import json

app = Flask(__name__)
app.secret_key = 'viaus-secret-key-2026'
app.config['SESSION_TYPE'] = 'filesystem'
app.config['SESSION_FILE_DIR'] = './flask_sessions'
Session(app)

def get_db():
    conn = sqlite3.connect('cms.db')
    conn.row_factory = sqlite3.Row
    return conn


# ─── AI Chat Instance ───
ddgs = DDGS()

SYSTEM_PROMPT = """You are Via VS AI — a powerful, knowledgeable assistant for the Via VS construction management platform.

Your capabilities:
1. CONSTRUCTION EXPERTISE: Material prices (INR), cost estimates, contractor advice, labour rates, building codes, interior design, paint colors, steel/cement/brick calculations, timelines.
2. GENERAL KNOWLEDGE: You can answer ANY question the user asks — science, technology, current events, math, coding, health, education, history, geography, etc.
3. WEB-POWERED: You have access to real-time internet search results. Use the provided search context to give accurate, up-to-date answers.

Rules:
- Give thorough, helpful answers (3-6 sentences typically).
- When search results are provided, cite specific facts from them.
- Use INR (₹) for Indian prices.
- Use emojis sparingly but effectively.
- If the user asks something personal or harmful, politely decline.
- Format lists and key data clearly.
- Be conversational and friendly."""

# ─── Chat History (per session) ───
chat_histories = {}

def get_chat_history(session_id):
    if session_id not in chat_histories:
        chat_histories[session_id] = []
    return chat_histories[session_id]

@app.route('/')
def index():
    return render_template('index.html')

# ─── Session Auth ───
@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '')
    role = data.get('role', 'consumer')
    name = data.get('name', email.split('@')[0])
    # Store user in session
    session['user'] = {'email': email, 'role': role, 'name': name}
    return jsonify({'success': True, 'role': role, 'email': email, 'name': name})

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    email = data.get('email', '')
    role = data.get('role', 'consumer')
    name = data.get('name', '')
    if not name: name = email.split('@')[0]
    session['user'] = {'email': email, 'role': role, 'name': name}
    
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("INSERT OR IGNORE INTO users (name, email, role) VALUES (?, ?, ?)", (name, email, role))
    
    if role == 'contractor':
        skills = json.dumps(["General Contracting"])
        cursor.execute("""
            INSERT INTO contractors (name, type, rating, experience, projects, price, available, avatar, reviews, phone, email, location, skills, bio)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (name, "General", 5.0, "0 yrs", 0, "₹1,000/day", True, name[0].upper(), 0, "+91 (Pending)", email, "Not Specified", skills, "Newly registered contractor on Via Us."))
    
    conn.commit()
    conn.close()

    return jsonify({'success': True, 'role': role, 'name': name})

@app.route('/api/logout')
def logout():
    session.clear()
    return jsonify({'success': True})

@app.route('/api/me')
def me():
    if 'user' in session:
        return jsonify(session['user'])
    return jsonify({'error': 'Not logged in'}), 401

@app.route('/api/contractors')
def get_contractors():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM contractors ORDER BY id DESC")
    rows = cursor.fetchall()
    contractors = []
    for r in rows:
        c = dict(r)
        if c.get('skills'): c['skills'] = json.loads(c['skills'])
        contractors.append(c)
    conn.close()
    return jsonify(contractors)

@app.route('/api/contractors/<int:cid>')
def get_contractor(cid):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM contractors WHERE id = ?", (cid,))
    row = cursor.fetchone()
    conn.close()
    if row:
        c = dict(row)
        if c.get('skills'): c['skills'] = json.loads(c['skills'])
        return jsonify(c)
    return jsonify({'error': 'Not found'}), 404

@app.route('/api/materials', methods=['GET', 'POST'])
def handle_materials():
    conn = get_db()
    cursor = conn.cursor()
    if request.method == 'POST':
        data = request.get_json()
        cursor.execute('''
            INSERT INTO materials (name, category, price, stock, unit, supplier, available, delivery, img)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            data.get('name', 'New Material'), data.get('category', 'General'), data.get('price', '₹0'),
            data.get('stock', 100), data.get('unit', 'units'), data.get('supplier', 'Supplier'),
            True, True, "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=500&q=80"
        ))
        conn.commit()
        mat_id = cursor.lastrowid
        cursor.execute("SELECT * FROM materials WHERE id = ?", (mat_id,))
        new_mat = dict(cursor.fetchone())
        conn.close()
        return jsonify(new_mat)
    
    cursor.execute("SELECT * FROM materials ORDER BY id DESC")
    materials = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(materials)

@app.route('/api/labourers')
def get_labourers():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM labourers ORDER BY id DESC")
    labourers = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(labourers)

@app.route('/api/projects', methods=['GET', 'POST'])
def handle_projects():
    conn = get_db()
    cursor = conn.cursor()
    
    if request.method == 'POST':
        data = request.get_json()
        cursor.execute('''
            INSERT INTO projects (title, progress, status, color_class, budget, workers, owner_name, contractor_name, project_type)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            data.get('title'), data.get('progress', 0), data.get('status', 'Planning'),
            data.get('color_class', 'secondary'), data.get('budget', 'TBD'), data.get('workers', '0'),
            data.get('owner_name', 'Unknown'), data.get('contractor_name', 'TBD'), data.get('project_type', 'consumer')
        ))
        conn.commit()
        conn.close()
        return jsonify({'success': True})
        
    cursor.execute("SELECT * FROM projects ORDER BY id DESC")
    projects = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(projects)

@app.route('/api/projects/<int:pid>', methods=['PUT'])
def update_project(pid):
    data = request.get_json()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        UPDATE projects
        SET progress = ?, status = ?, color_class = ?
        WHERE id = ?
    ''', (data.get('progress'), data.get('status'), data.get('color_class'), pid))
    conn.commit()
    conn.close()
    return jsonify({'success': True})

@app.route('/api/stats')
def get_stats():
    return jsonify({"contractors":2840,"labourers":12500,"materials":8600,"projects":1350})

# ─── AI Chatbot (Web-Search Powered) ───
def search_web_context(query, max_results=5):
    """Search the web and return formatted context from top results."""
    try:
        results = ddgs.text(query, max_results=max_results)
        if not results:
            return ""
        context_parts = []
        for i, r in enumerate(results, 1):
            title = r.get('title', '')
            body = r.get('body', '')
            href = r.get('href', '')
            context_parts.append(f"[{i}] {title}\n{body}\nSource: {href}")
        return "\n\n".join(context_parts)
    except Exception:
        return ""

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.get_json()
    user_msg = data.get('message', '')
    
    if not user_msg.strip():
        return jsonify({'reply': 'Please type a message!'})
    
    # Get or create session-based chat history
    session_id = session.get('_id', request.remote_addr or 'default')
    history = get_chat_history(session_id)
    
    try:
        # Step 1: Search the web for relevant context
        search_context = search_web_context(user_msg, max_results=5)
        
        # Step 2: Build an enriched prompt with search results + history
        history_text = ""
        if history:
            recent = history[-6:]  # Last 3 exchanges
            history_text = "\n".join([f"{'User' if h['role']=='user' else 'Assistant'}: {h['msg']}" for h in recent])
            history_text = f"\n\nRecent conversation:\n{history_text}\n"
        
        if search_context:
            enriched_prompt = (
                f"{SYSTEM_PROMPT}\n\n"
                f"--- WEB SEARCH RESULTS for \"{user_msg}\" ---\n"
                f"{search_context}\n"
                f"--- END SEARCH RESULTS ---\n"
                f"{history_text}\n"
                f"Using the search results above and your own knowledge, answer the user's question thoroughly.\n\n"
                f"User: {user_msg}\nAssistant:"
            )
        else:
            enriched_prompt = (
                f"{SYSTEM_PROMPT}\n"
                f"{history_text}\n"
                f"User: {user_msg}\nAssistant:"
            )
        
        # Step 3: Get AI response using a free provider (PollinationsAI via g4f)
        import g4f
        result = g4f.ChatCompletion.create(
            model="",
            provider=g4f.Provider.PollinationsAI,
            messages=[{"role": "user", "content": enriched_prompt}]
        )
        
        # Step 4: Store in history
        history.append({'role': 'user', 'msg': user_msg})
        history.append({'role': 'assistant', 'msg': result})
        
        # Keep history manageable (max 20 entries)
        if len(history) > 20:
            chat_histories[session_id] = history[-20:]
        
        return jsonify({'reply': result, 'web_searched': bool(search_context)})
    
    except Exception as e:
        # Fallback: try without search context using g4f
        try:
            import g4f
            result = g4f.ChatCompletion.create(
                model="",
                provider=g4f.Provider.PollinationsAI,
                messages=[{"role": "user", "content": f"{SYSTEM_PROMPT}\n\nUser: {user_msg}\nAssistant:"}]
            )
            return jsonify({'reply': result, 'web_searched': False})
        except Exception:
            return jsonify({'reply': fallback_chat(user_msg), 'web_searched': False})

def fallback_chat(msg):
    """Smart rule-based fallback when all APIs fail."""
    msg_lower = msg.lower()
    
    # Construction-specific
    if any(w in msg_lower for w in ['cement', 'concrete']):
        return "🧱 Portland Cement (OPC 53) is available at ₹380/bag from UltraTech. For 1000 sqft construction, you'll typically need ~400 bags. PPC cement costs about ₹350/bag and is better for residential use."
    elif any(w in msg_lower for w in ['steel', 'tmt', 'rebar']):
        return "🔩 TMT Steel Bars (Fe-500D) are priced at ₹58-65/kg. For 1000 sqft, you'll need ~3-4 tonnes. Top brands: Tata Tiscon, SAIL, JSW, Vizag Steel."
    elif any(w in msg_lower for w in ['brick', 'block']):
        return "🧱 Red clay bricks cost ₹7-10/piece, AAC blocks ₹45-55/piece (larger, lighter). For 1000 sqft walls, you'll need ~7000 bricks or ~1200 AAC blocks."
    elif any(w in msg_lower for w in ['cost', 'budget', 'estimate', 'price', 'rate']):
        return "💰 Construction cost estimates (2024-25):\n• Basic: ₹1,200-1,500/sqft\n• Standard: ₹1,500-2,200/sqft\n• Premium: ₹2,200-3,500/sqft\n• Ultra-luxury: ₹3,500-6,000/sqft\nThese include materials, labour, and contractor fees."
    elif any(w in msg_lower for w in ['paint', 'color', 'colour']):
        return "🎨 Top paint brands in India: Asian Paints (₹200-600/L), Berger (₹180-550/L), Nerolac (₹160-500/L). Popular choices: Asian Paints Royale for interiors, Apex Ultima for exteriors."
    elif any(w in msg_lower for w in ['plumb', 'pipe', 'water']):
        return "🔧 Plumbing costs: CPVC pipes ₹80-150/ft, PVC pipes ₹40-80/ft. Full plumbing for 1000 sqft home: ₹50,000-1,00,000. Brands: Supreme, Astral, Finolex."
    elif any(w in msg_lower for w in ['electric', 'wire', 'wiring']):
        return "⚡ Electrical wiring costs: ₹80-150/sqft. Copper wire (Havells/Polycab): ₹28-45/meter. Full electrical for 1000 sqft: ₹70,000-1,50,000 including fixtures."
    elif any(w in msg_lower for w in ['sand', 'aggregate', 'gravel']):
        return "⛏️ River sand: ₹50-65/cft, M-sand (manufactured): ₹35-50/cft. 20mm aggregate: ₹25-40/cft. For 1000 sqft, you'll need ~800 cft sand and ~400 cft aggregate."
    elif any(w in msg_lower for w in ['contractor', 'builder']):
        return "👷 Check our Contractors section! General contractors charge ₹800-2,000/day. Always verify: RERA registration, past projects, client reviews. Get 3+ quotes before finalizing."
    elif any(w in msg_lower for w in ['labour', 'worker', 'mason', 'carpenter']):
        return "👷 Daily labour rates in India:\n• Mason: ₹600-900/day\n• Carpenter: ₹700-1,000/day\n• Plumber: ₹800-1,200/day\n• Electrician: ₹700-1,100/day\n• Painter: ₹500-800/day\n• Helper: ₹400-550/day"
    
    # General knowledge fallback
    elif any(w in msg_lower for w in ['hello', 'hi', 'hey', 'good morning', 'good evening']):
        return "👋 Hello! I'm Via VS AI — your smart assistant. I can answer questions about construction, materials, costs, and much more! I also search the internet to give you the latest info. What would you like to know?"
    elif any(w in msg_lower for w in ['thank', 'thanks']):
        return "😊 You're welcome! Feel free to ask anything else — I'm here to help!"
    elif any(w in msg_lower for w in ['who are you', 'what are you', 'your name']):
        return "🤖 I'm Via VS AI — the smart assistant built into the Via VS construction platform. I can help with material prices, cost estimates, contractor advice, and I can also search the internet to answer any general question you have!"
    else:
        return "🤖 I couldn't connect to the internet right now, but I'm still here to help! I specialize in construction — materials, costs, contractors, timelines, and more. Try asking about cement prices, construction costs, or finding a contractor!"

@app.route('/api/chat/clear', methods=['POST'])
def clear_chat():
    """Clear chat history for current session."""
    session_id = session.get('_id', request.remote_addr or 'default')
    if session_id in chat_histories:
        del chat_histories[session_id]
    return jsonify({'success': True})

if __name__ == '__main__':
    app.run(debug=True, port=5000)

