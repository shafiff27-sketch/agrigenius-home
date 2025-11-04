#!/usr/bin/env python3
"""
Script to create an admin user for AgriGenius
Usage: python create_admin.py
"""

from app import app, db, User, bcrypt
import secrets
import string

def generate_secure_password(length=16):
    """Generate a secure random password"""
    alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
    password = ''.join(secrets.choice(alphabet) for _ in range(length))
    return password

def create_admin_user():
    """Create admin user with secure credentials"""
    try:
        with app.app_context():
            # Check if admin already exists
            existing_admin = User.query.filter_by(username='admin').first()
            if existing_admin:
                print("WARNING: Admin user 'admin' already exists!")
                return existing_admin
            
            # Generate secure password
            admin_password = generate_secure_password()
            
            # Create admin user
            hashed_pw = bcrypt.generate_password_hash(admin_password).decode('utf-8')
            
            admin_user = User(
                username='admin',
                password=hashed_pw,
                email='admin@agrigenius.com',
                first_name='AgriGenius',
                last_name='Administrator',
                is_admin=True,
                is_doc_poster=True,
                is_active=True
            )
            
            db.session.add(admin_user)
            db.session.commit()
            
            print("SUCCESS: Admin user created successfully!")
            print(f"Email: {admin_user.email}")
            print(f"Username: {admin_user.username}")
            print(f"Password: {admin_password}")
            print("Please save these credentials securely!")
            print("\nYou can now log in at: http://localhost:5000/login")
            
            return admin_user
            
    except Exception as e:
        print(f"ERROR creating admin user: {str(e)}")
        db.session.rollback()
        return None

if __name__ == '__main__':
    create_admin_user()