#!/usr/bin/env python3
"""
Migration script to add created_at field to existing users.
This script adds a created_at timestamp to all existing users in the database.
"""

import sys
import os

# Add the project root to the Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import app, db, User
from datetime import datetime

def migrate_users():
    """Add created_at field to existing users"""
    with app.app_context():
        try:
            # Get all users without created_at
            users_without_created_at = User.query.filter(User.created_at.is_(None)).all()
            
            print(f"Found {len(users_without_created_at)} users without created_at field")
            
            # Set created_at for existing users (use a default date)
            default_date = datetime(2024, 1, 1, 0, 0, 0)
            count = 0
            
            for user in users_without_created_at:
                user.created_at = default_date
                count += 1
                print(f"Updated user {user.username} with created_at: {default_date}")
            
            # Commit the changes
            db.session.commit()
            print(f"Successfully migrated {count} users")
            
            # Verify the migration
            total_users = User.query.count()
            users_with_created_at = User.query.filter(User.created_at.isnot(None)).count()
            
            print(f"Total users: {total_users}")
            print(f"Users with created_at: {users_with_created_at}")
            
            if total_users == users_with_created_at:
                print("✅ Migration completed successfully!")
            else:
                print("❌ Migration incomplete - some users still missing created_at")
                
        except Exception as e:
            print(f"❌ Migration failed: {e}")
            db.session.rollback()
            raise

if __name__ == "__main__":
    print("Starting migration: Add created_at to users")
    migrate_users()
    print("Migration script completed")