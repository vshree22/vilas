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

SYSTEM_PROMPT = """You are Via Us AI, a smart construction assistant. You help with:
- Material prices and availability in India (use INR)
- Construction cost estimates
- Finding contractors and labourers
- Budget planning
- Paint colors and interior design
- Construction timelines
- Steel, cement, brick requirements
Keep responses concise (2-4 sentences) and practical. Use emojis sparingly."""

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

# ─── AI Chatbot (Real via DuckDuckGo AI) ───
@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.get_json()
    user_msg = data.get('message', '')
    try:
        full_prompt = f"{SYSTEM_PROMPT}\n\nUser: {user_msg}\nAssistant:"
        result = ddgs.chat(user_msg, model="gpt-4o-mini")
        return jsonify({'reply': result})
    except Exception as e:
        # Fallback to rule-based if API fails
        return jsonify({'reply': fallback_chat(user_msg)})

def fallback_chat(msg):
    msg = msg.lower()
    if any(w in msg for w in ['cement','concrete']):
        return "🧱 Portland Cement (OPC 53) is available at ₹380/bag from UltraTech. For 1000 sqft, you'll need ~400 bags."
    elif any(w in msg for w in ['cost','budget','estimate','price']):
        return "💰 Rough estimates: Basic ₹1,200-1,500/sqft | Standard ₹1,500-2,000/sqft | Premium ₹2,000-3,500/sqft (materials + labour + contractor)."
    elif any(w in msg for w in ['hello','hi','hey']):
        return "👋 Hello! I'm Via Us AI. Ask me about materials, costs, contractors, or construction planning!"
    else:
        return "🤖 I can help with material prices, cost estimates, finding contractors, paint colors, and construction timelines. Try asking something specific!"

if __name__ == '__main__':
    app.run(debug=True, port=5000)
