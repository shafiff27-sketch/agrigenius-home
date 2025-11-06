#!/usr/bin/env python3
"""
Database migration script to add created_at column to user table.
This script performs the actual database schema change.
"""

import sys
import os

# Add the project root to the Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import app, db

def create_migration():
    """Add created_at column to user table"""
    with app.app_context():
        try:
            # Execute the ALTER TABLE statement directly
            from sqlalchemy import text
            db.session.execute(text("ALTER TABLE user ADD COLUMN created_at DATETIME DEFAULT '2024-01-01 00:00:00'"))
            db.session.commit()
            print("Successfully added created_at column to user table")
            
        except Exception as e:
            print(f"Error during migration: {e}")
            # Check if column already exists
            if "duplicate column name" in str(e).lower():
                print("created_at column already exists")
            else:
                db.session.rollback()
                raise

if __name__ == "__main__":
    print("Starting database migration: Add created_at column to user table")
    create_migration()
    print("Migration completed")