import sqlite3
from flask import g
import json

DATABASE = 'cms.db'

def get_db():
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect(DATABASE)
        db.row_factory = sqlite3.Row
    return db

def close_connection(exception):
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()

def init_db():
    db = sqlite3.connect(DATABASE)
    cursor = db.cursor()

    # Create tables
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT UNIQUE,
            phone TEXT,
            role TEXT
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS contractors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            type TEXT,
            rating REAL,
            experience TEXT,
            projects INTEGER,
            price TEXT,
            available BOOLEAN,
            avatar TEXT,
            reviews INTEGER,
            phone TEXT,
            email TEXT,
            location TEXT,
            skills TEXT,
            bio TEXT
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS materials (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            category TEXT,
            price TEXT,
            stock INTEGER,
            unit TEXT,
            supplier TEXT,
            available BOOLEAN,
            delivery BOOLEAN,
            img TEXT
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS labourers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            skill TEXT,
            experience TEXT,
            rating REAL,
            jobs INTEGER,
            daily_rate TEXT,
            available BOOLEAN,
            avatar TEXT
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            progress INTEGER,
            status TEXT,
            color_class TEXT,
            budget TEXT,
            workers TEXT,
            owner_name TEXT,
            contractor_name TEXT,
            project_type TEXT
        )
    ''')
    
    # Seed Data (Only if empty)
    cursor.execute("SELECT COUNT(*) FROM materials")
    if cursor.fetchone()[0] == 0:
        materials_data = [
            ("Portland Cement", "Cement", "₹380/bag", 1250, "50kg bag", "UltraTech", True, True, "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&q=80"),
            ("Red Clay Bricks", "Bricks", "₹8/piece", 50000, "piece", "BrickMasters", True, True, "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=500&q=80"),
            ("TMT Steel Bars", "Steel", "₹62/kg", 800, "kg", "Tata Steel", True, True, "https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=500&q=80"),
            ("River Sand", "Sand", "₹55/cft", 2000, "cft", "SandCorp", True, False, "https://images.unsplash.com/photo-1585647347384-2593bc35786b?w=500&q=80"),
            ("Asian Paints Royale", "Paint", "₹450/ltr", 300, "litre", "Asian Paints", True, True, "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=500&q=80"),
            ("Ceramic Floor Tiles", "Tiles", "₹45/sqft", 5000, "sqft", "Kajaria", True, True, "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=500&q=80"),
            ("PVC Pipes 4inch", "Plumbing", "₹120/pc", 100, "6ft piece", "Supreme", True, True, "https://images.unsplash.com/photo-1620619553751-24879659b646?w=500&q=80"),
            ("Copper Wire 2.5mm", "Electrical", "₹28/mtr", 1500, "metre", "Havells", True, True, "https://images.unsplash.com/photo-1558450117-640aeb7cb701?w=500&q=80")
        ]
        cursor.executemany("INSERT INTO materials (name, category, price, stock, unit, supplier, available, delivery, img) VALUES (?,?,?,?,?,?,?,?,?)", materials_data)

    cursor.execute("SELECT COUNT(*) FROM labourers")
    if cursor.fetchone()[0] == 0:
        labourers_data = [
            ("Ramu Kaka", "Mason", "18 yrs", 4.7, 420, "₹650", True, "RK"),
            ("Sunil Vishwakarma", "Carpenter", "12 yrs", 4.8, 280, "₹750", True, "SV"),
            ("Ganesh Lohar", "Welder", "8 yrs", 4.5, 150, "₹800", False, "GL"),
            ("Mohan Painter", "Painter", "14 yrs", 4.6, 320, "₹600", True, "MP")
        ]
        cursor.executemany("INSERT INTO labourers (name, skill, experience, rating, jobs, daily_rate, available, avatar) VALUES (?,?,?,?,?,?,?,?)", labourers_data)

    cursor.execute("SELECT COUNT(*) FROM contractors")
    if cursor.fetchone()[0] == 0:
        contractors_data = [
            ("Rajesh Kumar", "General", 4.8, "12 yrs", 45, "₹1,200/day", True, "RK", 120, "+91 9876543210", "rajesh@example.com", "Andheri East, Mumbai", json.dumps(["Plumbing", "Electrical", "Masonry"]), "Expert in residential buildings."),
            ("Vikram Singh", "Plumber", 4.9, "15 yrs", 112, "₹800/day", False, "VS", 85, "+91 9123456789", "vikram@example.com", "Bandra West, Mumbai", json.dumps(["Pipe Fitting", "Water Heaters"]), "Licensed master plumber."),
            ("Deepa Nair", "Architect", 4.7, "8 yrs", 24, "₹2,500/day", True, "DN", 40, "+91 9988776655", "deepa@example.com", "Powai, Mumbai", json.dumps(["3D Design", "Floor Plans"]), "Modern minimalist design expert.")
        ]
        cursor.executemany("INSERT INTO contractors (name, type, rating, experience, projects, price, available, avatar, reviews, phone, email, location, skills, bio) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)", contractors_data)
        
    db.commit()
    db.close()

if __name__ == '__main__':
    init_db()
    print("Database initialized successfully.")
