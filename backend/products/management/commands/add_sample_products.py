from django.core.management.base import BaseCommand
from products.models import Product
import random

class Command(BaseCommand):
    help = 'Add sample products to the database'

    def handle(self, *args, **options):
        # Sample products data
        sample_products = [
            # Electronics
            {
                'name': 'iPhone 15 Pro',
                'description': 'The latest iPhone with A17 Pro chip, titanium design, and advanced camera system. Experience the future of smartphone technology.',
                'price': 999.99,
                'stock': 25,
                'category': 'Electronics',
                'image': 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=400&fit=crop',
            },
            {
                'name': 'MacBook Air M2',
                'description': 'Supercharged by M2 chip, this MacBook Air delivers incredible performance with all-day battery life.',
                'price': 1199.99,
                'stock': 15,
                'category': 'Electronics',
                'image': 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400&h=400&fit=crop',
            },
            {
                'name': 'Sony WH-1000XM5 Headphones',
                'description': 'Industry-leading noise canceling headphones with exceptional sound quality and 30-hour battery life.',
                'price': 399.99,
                'stock': 40,
                'category': 'Electronics',
                'image': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
            },
            {
                'name': 'Samsung 55" 4K Smart TV',
                'description': 'Crystal clear 4K resolution with HDR support and built-in streaming apps.',
                'price': 649.99,
                'stock': 12,
                'category': 'Electronics',
                'image': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=400&fit=crop',
            },
            
            # Clothing
            {
                'name': 'Premium Cotton T-Shirt',
                'description': 'Comfortable, breathable cotton t-shirt perfect for everyday wear. Available in multiple colors.',
                'price': 29.99,
                'stock': 100,
                'category': 'Clothing',
                'image': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop',
            },
            {
                'name': 'Designer Denim Jeans',
                'description': 'High-quality denim jeans with perfect fit and durable construction.',
                'price': 89.99,
                'stock': 60,
                'category': 'Clothing',
                'image': 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=400&fit=crop',
            },
            {
                'name': 'Wool Winter Coat',
                'description': 'Stylish and warm wool coat perfect for cold weather. Available in multiple sizes.',
                'price': 199.99,
                'stock': 30,
                'category': 'Clothing',
                'image': 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=400&h=400&fit=crop',
            },
            {
                'name': 'Athletic Running Shoes',
                'description': 'Lightweight running shoes with advanced cushioning and breathable mesh upper.',
                'price': 129.99,
                'stock': 75,
                'category': 'Clothing',
                'image': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
            },
            
            # Books
            {
                'name': 'The Great Gatsby',
                'description': 'Classic American novel by F. Scott Fitzgerald. A timeless story of love, wealth, and tragedy.',
                'price': 12.99,
                'stock': 200,
                'category': 'Books',
            },
            {
                'name': 'Python Programming Guide',
                'description': 'Comprehensive guide to learning Python programming for beginners and intermediate developers.',
                'price': 39.99,
                'stock': 150,
                'category': 'Books',
            },
            {
                'name': 'The Psychology of Success',
                'description': 'Discover the mindset and strategies used by successful people to achieve their goals.',
                'price': 24.99,
                'stock': 80,
                'category': 'Books',
            },
            
            # Home
            {
                'name': 'Smart Home Security Camera',
                'description': 'WiFi-enabled security camera with night vision and mobile app control.',
                'price': 149.99,
                'stock': 45,
                'category': 'Home',
            },
            {
                'name': 'Memory Foam Pillow',
                'description': 'Ergonomic memory foam pillow for better sleep and neck support.',
                'price': 49.99,
                'stock': 90,
                'category': 'Home',
            },
            {
                'name': 'Ceramic Coffee Mug Set',
                'description': 'Set of 4 beautiful ceramic coffee mugs perfect for your morning coffee.',
                'price': 24.99,
                'stock': 120,
                'category': 'Home',
            },
            
            # Sports
            {
                'name': 'Yoga Mat Premium',
                'description': 'High-quality non-slip yoga mat with carrying strap. Perfect for all yoga practices.',
                'price': 39.99,
                'stock': 70,
                'category': 'Sports',
            },
            {
                'name': 'Professional Basketball',
                'description': 'Official size basketball with superior grip and durability for indoor and outdoor play.',
                'price': 34.99,
                'stock': 85,
                'category': 'Sports',
            },
            {
                'name': 'Adjustable Dumbbell Set',
                'description': 'Space-saving adjustable dumbbells that replace multiple weights. Perfect for home workouts.',
                'price': 299.99,
                'stock': 20,
                'category': 'Sports',
            },
            
            # Beauty
            {
                'name': 'Vitamin C Face Serum',
                'description': 'Brightening face serum with vitamin C and hyaluronic acid for glowing skin.',
                'price': 59.99,
                'stock': 110,
                'category': 'Beauty',
            },
            {
                'name': 'Natural Hair Shampoo',
                'description': 'Gentle, sulfate-free shampoo made with natural ingredients for all hair types.',
                'price': 19.99,
                'stock': 95,
                'category': 'Beauty',
            },
            {
                'name': 'Luxury Lipstick Set',
                'description': 'Set of 6 highly pigmented lipsticks in trending colors with long-lasting formula.',
                'price': 49.99,
                'stock': 65,
                'category': 'Beauty',
            },
            
            # Toys
            {
                'name': 'Educational Building Blocks',
                'description': 'Creative building blocks that help develop fine motor skills and creativity in children.',
                'price': 34.99,
                'stock': 80,
                'category': 'Toys',
            },
            {
                'name': 'Remote Control Car',
                'description': 'High-speed RC car with 2.4GHz remote control and rechargeable battery.',
                'price': 79.99,
                'stock': 50,
                'category': 'Toys',
            },
            {
                'name': 'Art Supply Kit',
                'description': 'Complete art supply kit with crayons, markers, colored pencils, and drawing paper.',
                'price': 29.99,
                'stock': 70,
                'category': 'Toys',
            },
            
            # Food & Snacks
            {
                'name': 'Organic Green Tea',
                'description': 'Premium organic green tea bags for a healthy and refreshing beverage.',
                'price': 14.99,
                'stock': 150,
                'category': 'Food',
            },
            {
                'name': 'Gourmet Coffee Beans',
                'description': 'Single-origin coffee beans with rich flavor and aromatic profile.',
                'price': 24.99,
                'stock': 100,
                'category': 'Food',
            },
            {
                'name': 'Artisan Chocolate Box',
                'description': 'Luxury chocolate box with 24 pieces of handcrafted chocolates in various flavors.',
                'price': 39.99,
                'stock': 60,
                'category': 'Food',
            },
            {
                'name': 'Premium Potato Chips',
                'description': 'Crispy kettle-cooked potato chips with sea salt. Perfect for snacking.',
                'price': 4.99,
                'stock': 200,
                'category': 'Snacks',
            },
            {
                'name': 'Mixed Nuts Trail Mix',
                'description': 'Healthy mix of almonds, cashews, and dried fruits for the perfect energy boost.',
                'price': 12.99,
                'stock': 120,
                'category': 'Snacks',
            },
            {
                'name': 'Gourmet Popcorn',
                'description': 'Premium popcorn kernels with truffle seasoning. Ready to pop and enjoy.',
                'price': 8.99,
                'stock': 90,
                'category': 'Snacks',
            },
            {
                'name': 'Artisanal Candy Assortment',
                'description': 'Handmade candies in various flavors including caramel, peppermint, and fruit varieties.',
                'price': 19.99,
                'stock': 75,
                'category': 'Snacks',
            },
            {
                'name': 'Protein Energy Bars',
                'description': 'Nutritious energy bars packed with protein and natural ingredients.',
                'price': 6.99,
                'stock': 150,
                'category': 'Snacks',
            },
            {
                'name': 'Wireless Earbuds Pro',
                'description': 'Premium wireless earbuds with active noise cancellation, 8-hour battery life, and superior sound quality.',
                'price': 199.99,
                'stock': 35,
                'category': 'Electronics',
            },
            {
                'name': 'Summer Floral Dress',
                'description': 'Light and airy floral dress perfect for summer outings. Made from breathable cotton fabric.',
                'price': 79.99,
                'stock': 45,
                'category': 'Clothing',
            },
            {
                'name': 'Data Science Handbook',
                'description': 'Comprehensive guide to data science concepts, tools, and techniques for aspiring data scientists.',
                'price': 49.99,
                'stock': 60,
                'category': 'Books',
            },
            {
                'name': 'High-Speed Blender',
                'description': 'Powerful kitchen blender with multiple speed settings, perfect for smoothies, soups, and more.',
                'price': 89.99,
                'stock': 25,
                'category': 'Home',
            },
            {
                'name': 'Tennis Racket Professional',
                'description': 'Lightweight graphite tennis racket designed for precision and power in competitive play.',
                'price': 159.99,
                'stock': 30,
                'category': 'Sports',
            },
            {
                'name': 'Complete Skincare Set',
                'description': 'Luxury skincare set including cleanser, toner, serum, and moisturizer for radiant skin.',
                'price': 129.99,
                'stock': 40,
                'category': 'Beauty',
            },
            {
                'name': 'Strategy Board Game',
                'description': 'Engaging strategy board game for 2-4 players that challenges tactical thinking and planning.',
                'price': 44.99,
                'stock': 55,
                'category': 'Toys',
            },
            {
                'name': 'Herbal Wellness Tea',
                'description': 'Blend of calming herbs including chamomile, peppermint, and ginger for relaxation and wellness.',
                'price': 16.99,
                'stock': 100,
                'category': 'Food',
            },
            {
                'name': 'Crunchy Granola Bars',
                'description': 'Delicious granola bars made with oats, nuts, and honey. Perfect for on-the-go snacking.',
                'price': 5.49,
                'stock': 180,
                'category': 'Snacks',
            },
        ]

        # Clear existing products
        Product.objects.all().delete()
        
        # Default images by category
        default_images = {
            'Electronics': 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=400&fit=crop',
            'Clothing': 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=400&fit=crop',
            'Books': 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=400&fit=crop',
            'Home': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop',
            'Sports': 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop',
            'Beauty': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=400&fit=crop',
            'Toys': 'https://images.unsplash.com/photo-1558877385-1199c1af4e0f?w=400&h=400&fit=crop',
            'Food': 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=400&fit=crop',
            'Snacks': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop',
        }

        # Create new products
        created_count = 0
        for product_data in sample_products:
            try:
                # Add default image if not provided
                if 'image' not in product_data:
                    product_data['image'] = default_images.get(product_data['category'], 'https://via.placeholder.com/400x400?text=Product')

                product = Product.objects.create(**product_data)
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'Created product: {product.name}')
                )
            except Exception as e:
                self.stdout.write(
                    self.style.ERROR(f'Error creating product {product_data["name"]}: {e}')
                )
        
        self.stdout.write(
            self.style.SUCCESS(f'Successfully created {created_count} products!')
        )