from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from users.models import Role, UserProfile

class Command(BaseCommand):
    help = 'Create default roles and test users'

    def handle(self, *args, **options):
        # Create default roles
        roles_data = [
            {
                'name': 'admin',
                'description': 'Administrator with full system access',
                'permissions': {
                    'can_manage_users': True,
                    'can_manage_products': True,
                    'can_manage_orders': True,
                    'can_view_analytics': True,
                    'can_manage_system': True
                }
            },
            {
                'name': 'seller',
                'description': 'Seller who can manage their products and orders',
                'permissions': {
                    'can_create_products': True,
                    'can_manage_own_products': True,
                    'can_view_own_orders': True,
                    'can_manage_inventory': True
                }
            },
            {
                'name': 'buyer',
                'description': 'Regular customer who can browse and purchase products',
                'permissions': {
                    'can_browse_products': True,
                    'can_place_orders': True,
                    'can_manage_cart': True,
                    'can_write_reviews': True
                }
            }
        ]

        for role_data in roles_data:
            role, created = Role.objects.get_or_create(
                name=role_data['name'],
                defaults={
                    'description': role_data['description'],
                    'permissions': role_data['permissions']
                }
            )
            if created:
                self.stdout.write(f'Created role: {role.name}')
            else:
                self.stdout.write(f'Role already exists: {role.name}')

        # Create test users
        test_users = [
            {
                'username': 'admin',
                'email': 'admin@example.com',
                'password': 'admin123',
                'first_name': 'Admin',
                'last_name': 'User',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True
            },
            {
                'username': 'seller1',
                'email': 'seller@example.com',
                'password': 'seller123',
                'first_name': 'John',
                'last_name': 'Seller',
                'role': 'seller'
            },
            {
                'username': 'buyer1',
                'email': 'buyer@example.com',
                'password': 'buyer123',
                'first_name': 'Jane',
                'last_name': 'Buyer',
                'role': 'buyer'
            }
        ]

        for user_data in test_users:
            user, created = User.objects.get_or_create(
                username=user_data['username'],
                defaults={
                    'email': user_data['email'],
                    'first_name': user_data['first_name'],
                    'last_name': user_data['last_name'],
                    'is_staff': user_data.get('is_staff', False),
                    'is_superuser': user_data.get('is_superuser', False)
                }
            )
            
            if created:
                user.set_password(user_data['password'])
                user.save()
                self.stdout.write(f'Created user: {user.username}')
            else:
                self.stdout.write(f'User already exists: {user.username}')

            # Create or update profile
            role = Role.objects.get(name=user_data['role'])
            profile, profile_created = UserProfile.objects.get_or_create(
                user=user,
                defaults={'role': role}
            )
            if not profile.role:
                profile.role = role
                profile.save()

        self.stdout.write(self.style.SUCCESS('Successfully created default roles and users'))
        self.stdout.write('Test credentials:')
        self.stdout.write('Admin: admin / admin123')
        self.stdout.write('Seller: seller1 / seller123')
        self.stdout.write('Buyer: buyer1 / buyer123')