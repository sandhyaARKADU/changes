from django.core.management.base import BaseCommand
from django.contrib.auth.models import User

class Command(BaseCommand):
    help = 'Add sample users to the database'

    def handle(self, *args, **options):
        # Sample users data
        sample_users = [
            {
                'username': 'admin',
                'email': 'admin@example.com',
                'password': 'admin123',
                'first_name': 'Admin',
                'last_name': 'User',
                'is_staff': True,
                'is_superuser': True,
            },
            {
                'username': 'testuser',
                'email': 'test@example.com',
                'password': 'password123',
                'first_name': 'Test',
                'last_name': 'User',
            },
            {
                'username': 'john_doe',
                'email': 'john@example.com',
                'password': 'john123',
                'first_name': 'John',
                'last_name': 'Doe',
            },
            {
                'username': 'jane_smith',
                'email': 'jane@example.com',
                'password': 'jane123',
                'first_name': 'Jane',
                'last_name': 'Smith',
            },
        ]

        # Create users
        created_count = 0
        created_users = []
        for user_data in sample_users:
            try:
                password = user_data.pop('password')
                user = User.objects.create_user(**user_data, password=password)
                created_count += 1
                created_users.append({
                    'username': user.username,
                    'password': password,
                    'email': user.email
                })
                self.stdout.write(
                    self.style.SUCCESS(f'Created user: {user.username} ({user.email})')
                )
            except Exception as e:
                self.stdout.write(
                    self.style.ERROR(f'Error creating user {user_data["username"]}: {e}')
                )

        self.stdout.write(
            self.style.SUCCESS(f'Successfully created {created_count} users!')
        )
        if created_users:
            self.stdout.write(
                self.style.WARNING('Sample login credentials:')
            )
            for user in created_users:
                self.stdout.write(
                    f'  {user["username"]}: {user["password"]} ({user["email"]})'
                )