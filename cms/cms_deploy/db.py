import sqlite3
from flask import g
import json
import random
import uuid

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

    # ---------- Seed Materials ----------
    cursor.execute("SELECT COUNT(*) FROM materials")
    if cursor.fetchone()[0] == 0:
        categories = ["Cement","Bricks","Steel","Sand","Paint","Tiles","Plumbing","Electrical","Stone","Drywall","Ceiling","Windows","Siding"]
        suppliers = ["UltraTech","BrickMasters","Tata Steel","SandCorp","Asian Paints","Kajaria","Supreme","Havells","GraniteCo","GypsumCorp","CeilTech","AluFrames","FiberCo"]
        # start with a few concrete examples
        materials_data = [
            ("PVC Pipes 4inch", "Plumbing", "₹120/pc", 100, "6ft piece", "Supreme", True, True, "https://images.unsplash.com/photo-1620619553751-24879659b646?w=500&q=80"),
            ("Copper Wire 2.5mm", "Electrical", "₹28/mtr", 1500, "metre", "Havells", True, True, "https://images.unsplash.com/photo-1558450117-640aeb7cb701?w=500&q=80"),
            ("Granite Countertops", "Stone", "₹1500/sqft", 200, "sqft", "GraniteCo", True, True, "https://images.unsplash.com/photo-1595606998620-f9b2bdc0c7b9?w=500&q=80"),
            ("Gypsum Boards", "Drywall", "₹35/sheet", 1000, "sheet", "GypsumCorp", True, True, "https://images.unsplash.com/photo-1581094656576-5bb7be0e1f4e?w=500&q=80"),
            ("PVC Ceiling Tiles", "Ceiling", "₹12/tile", 3000, "tile", "CeilTech", True, True, "https://images.unsplash.com/photo-1604537529422-5a7d6b5c8bb3?w=500&q=80"),
            ("Aluminium Windows", "Windows", "₹2500/piece", 150, "piece", "AluFrames", True, True, "https://images.unsplash.com/photo-1588613068960-0fa9c5f0ef2e?w=500&q=80"),
            ("Fiber Cement Siding", "Siding", "₹90/sqft", 500, "sqft", "FiberCo", True, True, "https://images.unsplash.com/photo-1624378969835-8d6c2a9f9d5b?w=500&q=80")
        ]
        while len(materials_data) < 120:
            name = f"{random.choice(['Premium','Standard','Eco','Pro'])} {random.choice(['Cement','Bricks','Bars','Sand','Paint','Tiles','Pipes','Wire','Countertops','Boards','Ceiling Tiles','Windows','Siding'])} {uuid.uuid4().hex[:6]}"
            category = random.choice(categories)
            # choose unit based on category
            if category == "Cement":
                unit = "bag"
            elif category in ["Bricks","Tiles","Siding"]:
                unit = "piece"
            elif category in ["Steel","Sand"]:
                unit = "kg"
            elif category == "Paint":
                unit = "ltr"
            else:
                unit = "pc"
            price = f"₹{random.randint(30,2000)}/{unit}"
            stock = random.randint(100,5000)
            supplier = random.choice(suppliers)
            available = True
            delivery = random.choice([True, False])
            img = f"https://picsum.photos/seed/{uuid.uuid4()}/500/400"
            materials_data.append((name, category, price, stock, unit, supplier, available, delivery, img))
        cursor.executemany("INSERT INTO materials (name, category, price, stock, unit, supplier, available, delivery, img) VALUES (?,?,?,?,?,?,?,?,?)", materials_data)

    # ---------- Seed Labourers ----------
    cursor.execute("SELECT COUNT(*) FROM labourers")
    if cursor.fetchone()[0] == 0:
        skills = ["Mason","Carpenter","Welder","Painter","Electrician","Plumber","Flooring Specialist","Tile Setter","Roofer","Drywall Installer","Concrete Contractor"]
        labourers_data = []
        # a few explicit entries
        labourers_data.extend([
            ("Ramu Kaka", "Mason", "18 yrs", 4.7, 420, "₹650", True, "RK"),
            ("Sunil Vishwakarma", "Carpenter", "12 yrs", 4.8, 280, "₹750", True, "SV"),
            ("Ganesh Lohar", "Welder", "8 yrs", 4.5, 150, "₹800", False, "GL"),
            ("Mohan Painter", "Painter", "14 yrs", 4.6, 320, "₹600", True, "MP")
        ])
        while len(labourers_data) < 120:
            fname = random.choice(["Amit","Sita","Rahul","Neha","Vikram","Pooja","Deepak","Anita","Karan","Lata","Manoj","Rohan","Priya","Kavita","Sanjay"])
            lname = random.choice(["Patel","Sharma","Singh","Gupta","Chauhan","Mehta","Kumar","Rao","Joshi","Verma","Nair","Shah"])
            name = f"{fname} {lname}"
            skill = random.choice(skills)
            experience = f"{random.randint(5,20)} yrs"
            rating = round(random.uniform(4.5,5.0),1)
            jobs = random.randint(100,600)
            daily_rate = f"₹{random.randint(500,1500)}"
            available = random.choice([True, False])
            avatar = fname[0] + lname[0]
            labourers_data.append((name, skill, experience, rating, jobs, daily_rate, available, avatar))
        cursor.executemany("INSERT INTO labourers (name, skill, experience, rating, jobs, daily_rate, available, avatar) VALUES (?,?,?,?,?,?,?,?)", labourers_data)

    # ---------- Seed Contractors ----------
    cursor.execute("SELECT COUNT(*) FROM contractors")
    if cursor.fetchone()[0] == 0:
        contractor_types = ["General","Plumber","Architect","Electrician","Designer","Carpenter","Mason"]
        contractors_data = []
        # a few explicit entries
        contractors_data.extend([
            ("Rajesh Kumar", "General", 4.8, "12 yrs", 45, "₹1,200/day", True, "RK", 120, "+91 9876543210", "rajesh@example.com", "Andheri East, Mumbai", json.dumps(["Plumbing","Electrical","Masonry"]), "Expert in residential buildings."),
            ("Vikram Singh", "Plumber", 4.9, "15 yrs", 112, "₹800/day", False, "VS", 85, "+91 9123456789", "vikram@example.com", "Bandra West, Mumbai", json.dumps(["Pipe Fitting","Water Heaters"]), "Licensed master plumber."),
            ("Deepa Nair", "Architect", 4.7, "8 yrs", 24, "₹2,500/day", True, "DN", 40, "+91 9988776655", "deepa@example.com", "Powai, Mumbai", json.dumps(["3D Design","Floor Plans"]), "Modern minimalist design expert.")
        ])
        while len(contractors_data) < 120:
            fname = random.choice(["Rajat","Vikram","Deepak","Anita","Sanjay","Priya","Kiran","Mona","Arun","Neeraj","Aditi","Kavita","Rohit","Manish","Sneha"])
            lname = random.choice(["Kumar","Singh","Nair","Shah","Patel","Rao","Joshi","Verma","Sharma","Gupta"])
            name = f"{fname} {lname}"
            type_ = random.choice(contractor_types)
            rating = round(random.uniform(4.5,5.0),1)
            experience = f"{random.randint(5,20)} yrs"
            projects = random.randint(10,200)
            price = f"₹{random.randint(500,2000)}/day"
            available = random.choice([True, False])
            avatar = fname[0] + lname[0]
            reviews = random.randint(50,200)
            phone = f"+91 {random.randint(6000000000,9999999999)}"
            email = f"{fname.lower()}{lname.lower()}@example.com"
            location = random.choice(["Andheri East, Mumbai","Bandra West, Mumbai","Powai, Mumbai","Delhi","Bengaluru"])
            skills = json.dumps(random.sample(["Plumbing","Electrical","Masonry","Carpentry","Design","Painting","Flooring","Roofing","Landscaping"], k=3))
            bio = "Experienced professional."
            contractors_data.append((name, type_, rating, experience, projects, price, available, avatar, reviews, phone, email, location, skills, bio))
        cursor.executemany("INSERT INTO contractors (name, type, rating, experience, projects, price, available, avatar, reviews, phone, email, location, skills, bio) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)", contractors_data)

    db.commit()
    db.close()

if __name__ == '__main__':
    init_db()
    print("Database initialized successfully.")
