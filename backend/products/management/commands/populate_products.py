from django.core.management.base import BaseCommand
from products.models import Product

class Command(BaseCommand):
    help = 'Populate database with sample products'

    def handle(self, *args, **options):
        # Clear existing products
        Product.objects.all().delete()
        
        sample_products = [
            {
                'name': 'Women Cotton Kurti',
                'description': 'Stylish cotton kurti for women, comfortable and trendy',
                'price': 299,
                'category': 'Fashion',
                'image': 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=300&h=300&fit=crop',
                'stock': 50
            },
            {
                'name': 'Men Casual Shirt',
                'description': 'Comfortable casual shirt for men, perfect for daily wear',
                'price': 399,
                'category': 'Fashion',
                'image': 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=300&h=300&fit=crop',
                'stock': 30
            },
            {
                'name': 'Wireless Earbuds',
                'description': 'High quality wireless earbuds with noise cancellation',
                'price': 799,
                'category': 'Electronics',
                'image': 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=300&h=300&fit=crop',
                'stock': 25
            },
            {
                'name': 'Kitchen Storage Set',
                'description': 'Set of 3 kitchen storage containers, airtight and durable',
                'price': 199,
                'category': 'Home',
                'image': 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300&h=300&fit=crop',
                'stock': 40
            },
            {
                'name': 'Phone Back Cover',
                'description': 'Stylish and protective phone back cover',
                'price': 99,
                'category': 'Electronics',
                'image': 'https://images.unsplash.com/photo-1601593346740-925612772716?w=300&h=300&fit=crop',
                'stock': 100
            },
            {
                'name': 'Women Handbag',
                'description': 'Trendy handbag for women, spacious and stylish',
                'price': 599,
                'category': 'Fashion',
                'image': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300&h=300&fit=crop',
                'stock': 20
            },
            {
                'name': 'LED Bulb Set',
                'description': 'Energy efficient LED bulbs pack of 4',
                'price': 249,
                'category': 'Home',
                'image': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop',
                'stock': 60
            },
            {
                'name': 'Fitness Tracker',
                'description': 'Smart fitness tracker with heart rate monitor',
                'price': 1299,
                'category': 'Electronics',
                'image': 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=300&h=300&fit=crop',
                'stock': 15
            }
        ]
        
        for product_data in sample_products:
            Product.objects.create(**product_data)
        
        self.stdout.write(
            self.style.SUCCESS(f'Successfully created {len(sample_products)} products')
        )