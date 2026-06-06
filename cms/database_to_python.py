import sqlite3
conn = sqlite3.connect('your_database.db')
cursor = conn.cursor()

# Table: users
cursor.execute("""CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT UNIQUE,
            phone TEXT,
            role TEXT
        )""")

# Example fetch from users
cursor.execute("SELECT * FROM users")
users_rows = cursor.fetchall()
print("users:", users_rows)

# Table: contractors
cursor.execute("""CREATE TABLE contractors (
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
        )""")

# Example fetch from contractors
cursor.execute("SELECT * FROM contractors")
contractors_rows = cursor.fetchall()
print("contractors:", contractors_rows)

# Table: materials
cursor.execute("""CREATE TABLE materials (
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
        )""")

# Example fetch from materials
cursor.execute("SELECT * FROM materials")
materials_rows = cursor.fetchall()
print("materials:", materials_rows)

# Table: labourers
cursor.execute("""CREATE TABLE labourers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            skill TEXT,
            experience TEXT,
            rating REAL,
            jobs INTEGER,
            daily_rate TEXT,
            available BOOLEAN,
            avatar TEXT
        )""")

# Example fetch from labourers
cursor.execute("SELECT * FROM labourers")
labourers_rows = cursor.fetchall()
print("labourers:", labourers_rows)

# Table: projects
cursor.execute("""CREATE TABLE projects (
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
        )""")

# Example fetch from projects
cursor.execute("SELECT * FROM projects")
projects_rows = cursor.fetchall()
print("projects:", projects_rows)

conn.commit()
conn.close()
