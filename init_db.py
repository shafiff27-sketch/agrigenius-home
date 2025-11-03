from app import app, db, AIMode, SubCommunity, CommunityPost, SharedResource, TutorialSeries, TutorialLesson, User
from werkzeug.security import generate_password_hash
import datetime

with app.app_context():
    # Create all tables
    db.create_all()
    
    # Check if ai_mode table is empty and populate with default values if needed
    if not AIMode.query.first():
        # Create default AI modes
        learn_mode = AIMode(
            name='learn',
            display_name='Learn Mode',
            description='AI assistant focused on educational content',
            icon='school',
            color='#4CAF50',
            is_active=True
        )
        
        chat_mode = AIMode(
            name='chat',
            display_name='Chat Mode',
            description='General conversation with the AI assistant',
            icon='chat',
            color='#2196F3',
            is_active=True
        )
        
        advisor_mode = AIMode(
            name='advisor',
            display_name='Advisor Mode',
            description='Get agricultural advice from the AI assistant',
            icon='eco',
            color='#FF9800',
            is_active=True
        )
        
        # Add the modes to the database
        db.session.add(learn_mode)
        db.session.add(chat_mode)
        db.session.add(advisor_mode)
        
        # Commit the changes
        db.session.commit()

    # Create sample communities if none exist
    if not SubCommunity.query.first():

        # Create admin user if not exists
        admin = User.query.filter_by(username='admin').first()
        if not admin:
            admin = User(
                username='admin',
                password=generate_password_hash('admin123'),
                is_admin=True,
                is_doc_poster=True
            )
            db.session.add(admin)
            db.session.commit()

        # Create sample communities
        crop_community = SubCommunity(
            name='cropmanagement',
            display_name='Crop Management',
            description='Discussions about crop cultivation, pest control, and harvesting techniques',
            created_by=admin.id,
            member_count=1
        )

        tech_community = SubCommunity(
            name='agritech',
            display_name='AgriTech & Innovation',
            description='Latest agricultural technology, IoT sensors, and farming innovations',
            created_by=admin.id,
            member_count=1
        )

        sustainable_community = SubCommunity(
            name='sustainable',
            display_name='Sustainable Farming',
            description='Eco-friendly farming practices and environmental stewardship',
            created_by=admin.id,
            member_count=1
        )

        db.session.add(crop_community)
        db.session.add(tech_community)
        db.session.add(sustainable_community)
        db.session.commit()

        # Create sample posts
        post1 = CommunityPost(
            title='Best practices for organic pest control in tomatoes',
            content='I\'ve been experimenting with neem oil and companion planting for pest control in my tomato garden. The results have been impressive! Here are my top tips...',
            author_id=admin.id,
            community_id=crop_community.id,
            upvotes=15,
            score=15
        )

        post2 = CommunityPost(
            title='IoT sensors revolutionizing precision agriculture',
            content='Just installed a new weather station and soil moisture sensors. The data is incredible for making irrigation decisions. Has anyone else tried this?',
            author_id=admin.id,
            community_id=tech_community.id,
            upvotes=23,
            score=23
        )

        db.session.add(post1)
        db.session.add(post2)
        db.session.commit()

    # Create sample shared resources
    if not SharedResource.query.first():
        admin = User.query.filter_by(username='admin').first()

        resource1 = SharedResource(
            title='Organic Pest Control Guide',
            description='A comprehensive guide to identifying and controlling common garden pests using organic methods',
            resource_type='guide',
            category='Crop Management',
            author_id=admin.id,
            external_url='https://example.com/organic-pest-guide',
            upvotes=12,
            score=12,
            downloads=45,
            views=120
        )

        resource2 = SharedResource(
            title='Farm Budget Template',
            description='Excel template for tracking farm expenses, income, and profitability analysis',
            resource_type='template',
            category='Farm Management',
            author_id=admin.id,
            external_url='https://example.com/farm-budget-template.xlsx',
            upvotes=28,
            score=28,
            downloads=156,
            views=340
        )

        db.session.add(resource1)
        db.session.add(resource2)
        db.session.commit()

    # Create sample tutorial series
    if not TutorialSeries.query.first():
        admin = User.query.filter_by(username='admin').first()

        series1 = TutorialSeries(
            title='Introduction to Precision Agriculture',
            description='Learn the fundamentals of precision farming using modern technology and data-driven decision making',
            instructor_id=admin.id,
            category='Precision Agriculture',
            level='beginner',
            duration_hours=6,
            is_published=True,
            is_featured=True,
            enrollment_count=0,
            rating=4.8,
            review_count=0
        )

        db.session.add(series1)
        db.session.commit()

        # Create lessons for the series
        lesson1 = TutorialLesson(
            series_id=series1.id,
            title='What is Precision Agriculture?',
            description='Understanding the basics of precision farming and its benefits',
            content_type='text',
            content='Precision agriculture is a farming management concept that uses technology to observe, measure, and respond to variability in crops...',
            order=1,
            duration_minutes=20,
            is_preview=True,
            views=0
        )

        lesson2 = TutorialLesson(
            series_id=series1.id,
            title='GPS and Mapping Technologies',
            description='How GPS technology enables precise field mapping and operations',
            content_type='text',
            content='GPS technology allows farmers to create accurate field maps and guide farming equipment with centimeter-level precision...',
            order=2,
            duration_minutes=25,
            views=0
        )

        db.session.add(lesson1)
        db.session.add(lesson2)
        db.session.commit()

    print('Database initialized successfully with sample Reddit-style data!')