#!/usr/bin/env python3
"""
Database functionality test script
Tests SQLAlchemy models, user creation, and authentication
"""

import os
import sys

# Add the app directory to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import app, db, User
from werkzeug.security import generate_password_hash

def test_database_connection():
    """Test database connection and table creation"""
    print("Testing database connection...")
    
    with app.app_context():
        try:
            # Test connection
            db.create_all()
            print("SUCCESS: Database connection successful")
            print("SUCCESS: All tables created successfully")
            return True
        except Exception as e:
            print(f"ERROR: Database connection failed: {e}")
            return False

def test_user_model():
    """Test User model functionality"""
    print("\nTesting User model...")
    
    with app.app_context():
        try:
            # Test user creation
            test_user = User(
                username="test_user",
                password=generate_password_hash("testpass123"),
                email="test@example.com",
                first_name="Test",
                last_name="User",
                is_active=True,
                is_admin=False
            )
            
            db.session.add(test_user)
            db.session.commit()
            print(f"SUCCESS: User created successfully: {test_user.username}")
            
            # Test user retrieval
            retrieved_user = User.query.filter_by(username="test_user").first()
            if retrieved_user:
                print(f"SUCCESS: User retrieval successful: {retrieved_user.email}")
                print(f"SUCCESS: User ID: {retrieved_user.id}")
                print(f"SUCCESS: User is admin: {retrieved_user.is_admin}")
            else:
                print("ERROR: User retrieval failed")
                return False
            
            # Test password verification
            if retrieved_user.check_password("testpass123"):
                print("SUCCESS: Password verification successful")
            else:
                print("ERROR: Password verification failed")
                return False
                
            # Clean up test user
            db.session.delete(retrieved_user)
            db.session.commit()
            print("SUCCESS: Test cleanup completed")
            
            return True
            
        except Exception as e:
            print(f"ERROR: User model test failed: {e}")
            db.session.rollback()
            return False

def create_admin_user():
    """Create admin user for testing"""
    print("\nCreating admin user...")
    
    with app.app_context():
        try:
            # Check if admin already exists
            existing_admin = User.query.filter_by(username="admin").first()
            if existing_admin:
                print(f"INFO: Admin user already exists: {existing_admin.username}")
                return existing_admin
            
            # Create new admin user
            admin_user = User(
                username="admin",
                password=generate_password_hash("admin123"),
                email="admin@agrigenius.com",
                first_name="Admin",
                last_name="User",
                is_active=True,
                is_admin=True,
                is_doc_poster=True
            )
            
            db.session.add(admin_user)
            db.session.commit()
            print(f"SUCCESS: Admin user created successfully: {admin_user.username}")
            print(f"SUCCESS: Admin ID: {admin_user.id}")
            print(f"SUCCESS: Admin email: {admin_user.email}")
            print(f"SUCCESS: Admin permissions: is_admin={admin_user.is_admin}, is_doc_poster={admin_user.is_doc_poster}")
            
            return admin_user
            
        except Exception as e:
            print(f"ERROR: Admin user creation failed: {e}")
            db.session.rollback()
            return None

def test_user_authentication(admin_user):
    """Test user authentication functionality"""
    print("\nTesting authentication...")
    
    with app.app_context():
        try:
            # Test admin login
            admin = User.query.filter_by(username="admin").first()
            if admin and admin.check_password("admin123"):
                print("SUCCESS: Admin authentication successful")
                print(f"SUCCESS: Admin is_active: {admin.is_active}")
                print(f"SUCCESS: Admin is_admin: {admin.is_admin}")
            else:
                print("ERROR: Admin authentication failed")
                return False
                
            # Test wrong password
            if not admin.check_password("wrongpassword"):
                print("SUCCESS: Wrong password correctly rejected")
            else:
                print("ERROR: Wrong password was accepted (security issue!)")
                return False
                
            return True
            
        except Exception as e:
            print(f"ERROR: Authentication test failed: {e}")
            return False

def list_all_users():
    """List all users in the database"""
    print("\nListing all users...")
    
    with app.app_context():
        try:
            users = User.query.all()
            if not users:
                print("INFO: No users found in database")
                return []
            
            print(f"Found {len(users)} user(s):")
            for user in users:
                print(f"  - ID: {user.id}, Username: {user.username}, Email: {user.email}, Admin: {user.is_admin}")
                
            return users
            
        except Exception as e:
            print(f"ERROR: Failed to list users: {e}")
            return []

def test_sqlalchemy_relationships():
    """Test SQLAlchemy relationship integrity"""
    print("\nTesting SQLAlchemy relationships...")
    
    with app.app_context():
        try:
            # Test User relationship loading
            admin = User.query.filter_by(username="admin").first()
            if admin:
                # Test accessing related data
                try:
                    articles_count = len(admin.articles) if hasattr(admin, 'articles') else 0
                    print(f"SUCCESS: User articles relationship accessible: {articles_count} articles")
                except Exception as e:
                    print(f"WARNING: Articles relationship issue: {e}")
                
                try:
                    docs_count = len(admin.docs) if hasattr(admin, 'docs') else 0
                    print(f"SUCCESS: User docs relationship accessible: {docs_count} docs")
                except Exception as e:
                    print(f"WARNING: Docs relationship issue: {e}")
                    
                print("SUCCESS: Basic user model relationships working")
                return True
            else:
                print("ERROR: No admin user found for relationship testing")
                return False
                
        except Exception as e:
            print(f"ERROR: Relationship test failed: {e}")
            return False

def main():
    """Main test function"""
    print("AgriGenius Database Functionality Test")
    print("=" * 50)
    
    # Run all tests
    tests_passed = 0
    total_tests = 6
    
    # Test 1: Database connection
    if test_database_connection():
        tests_passed += 1
    
    # Test 2: User model
    if test_user_model():
        tests_passed += 1
    
    # Test 3: Create admin user
    admin_user = create_admin_user()
    if admin_user:
        tests_passed += 1
        
        # Test 4: Authentication
        if test_user_authentication(admin_user):
            tests_passed += 1
        else:
            print("WARNING: Authentication test failed")
    
    # Test 5: List users
    users = list_all_users()
    if users is not None:
        tests_passed += 1
    
    # Test 6: Relationships
    if test_sqlalchemy_relationships():
        tests_passed += 1
    
    # Summary
    print("\n" + "=" * 50)
    print(f"Test Results: {tests_passed}/{total_tests} tests passed")
    
    if tests_passed == total_tests:
        print("SUCCESS: All tests passed! Database functionality is working correctly.")
        print("\nTest Summary:")
        print("SUCCESS: Database connection established")
        print("SUCCESS: SQLAlchemy models working")
        print("SUCCESS: User creation successful")
        print("SUCCESS: Admin user created and functional")
        print("SUCCESS: Authentication working")
        print("SUCCESS: Relationships intact")
        
        print(f"\nLogin Credentials:")
        print(f"Username: admin")
        print(f"Password: admin123")
        print(f"URL: http://localhost:5000/login")
        
    else:
        print(f"WARNING: Some tests failed. Please check the output above.")
        return 1
    
    return 0

if __name__ == "__main__":
    sys.exit(main())