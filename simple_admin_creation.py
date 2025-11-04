#!/usr/bin/env python3
"""
Simple admin user creation without complex relationships
"""

from app import app, db, bcrypt
import secrets
import string

def create_simple_admin():
    """Create admin user with minimal relationship issues"""
    try:
        with app.app_context():
            # Check if admin exists
            from sqlalchemy import text
            result = db.session.execute(text("SELECT COUNT(*) FROM user WHERE username = 'admin'")).scalar()
            if result > 0:
                print("WARNING: Admin user already exists!")
                return
            
            # Generate password
            password = "Admin123!@#"
            hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')
            
            # Insert directly using raw SQL to avoid relationship conflicts
            db.session.execute(text("""
                INSERT INTO user (username, password, email, first_name, last_name, is_active, is_admin, created_at) 
                VALUES ('admin', :password, 'admin@agrigenius.com', 'AgriGenius', 'Administrator', 1, 1, CURRENT_TIMESTAMP)
            """), {"password": hashed_pw})
            
            db.session.commit()
            
            print("SUCCESS: Admin user created!")
            print("Username: admin")
            print("Password: Admin123!@#")
            print("Email: admin@agrigenius.com")
            print("URL: http://localhost:5000/login")
            
    except Exception as e:
        print(f"ERROR: {str(e)}")
        try:
            db.session.rollback()
        except:
            pass

if __name__ == '__main__':
    create_simple_admin()