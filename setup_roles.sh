#!/bin/bash

# Backend Setup
cd backend
python3 manage.py makemigrations users
python3 manage.py migrate
python3 manage.py collectstatic --noinput

# Create default roles
python3 manage.py shell << EOF
from users.models import Role
roles = [
    {'name': 'admin', 'description': 'System Administrator'},
    {'name': 'seller', 'description': 'Product Seller'},
    {'name': 'buyer', 'description': 'Customer/Buyer'},
    {'name': 'delivery_boy', 'description': 'Delivery Personnel'}
]
for role_data in roles:
    role, created = Role.objects.get_or_create(name=role_data['name'], defaults=role_data)
    if created:
        role.permissions = Role.get_default_permissions(role_data['name'])
        role.save()
        print(f"Created role: {role_data['name']}")
EOF

# Start backend
python3 manage.py runserver 8000 &

# Frontend Setup
cd ../frontend
npm install
npm start