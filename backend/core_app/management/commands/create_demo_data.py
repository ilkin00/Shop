from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from core_app.models import *
import random
from datetime import timedelta
from django.utils import timezone

User = get_user_model()

class Command(BaseCommand):
    help = 'Create demo data for the e-commerce site'
    
    def handle(self, *args, **options):
        self.stdout.write('Creating demo data...')
        
        # Kullanıcılar oluştur
        users = []
        for i in range(10):
            user = User.objects.create_user(
                username=f'user{i}',
                email=f'user{i}@example.com',
                password='password123',
                first_name=f'First{i}',
                last_name=f'Last{i}',
                phone=f'555-{i:03d}'
            )
            users.append(user)
        
        # Admin kullanıcısı
        admin = User.objects.create_superuser(
            username='admin',
            email='admin@example.com',
            password='admin123',
            first_name='Admin',
            last_name='User'
        )
        
        # Kategoriler oluştur
        categories = []
        category_names = ['Electronics', 'Clothing', 'Books', 'Software', 'Music', 'Courses']
        
        for name in category_names:
            category = Category.objects.create(
                name=name,
                slug=name.lower(),
                description=f'Description for {name} category'
            )
            categories.append(category)
        
        # Ürünler oluştur
        products = []
        for i in range(50):
            category = random.choice(categories)
            product_type = random.choice(['physical', 'digital'])
            
            product = Product.objects.create(
                name=f'Product {i}',
                slug=f'product-{i}',
                description=f'Detailed description for product {i}. This is a great product with many features.',
                short_description=f'Short description for product {i}',
                base_price=random.uniform(10, 500),
                discount_price=random.uniform(5, 400) if random.choice([True, False]) else None,
                category=category,
                product_type=product_type,
                stock_quantity=random.randint(0, 100) if product_type == 'physical' else 0,
                is_featured=random.choice([True, False]),
                is_active=True
            )
            
            # Ürün resimleri
            for j in range(random.randint(1, 4)):
                ProductImage.objects.create(
                    product=product,
                    image='products/demo.jpg',  # Demo resim
                    alt_text=f'Image {j} for {product.name}',
                    is_primary=(j == 0)
                )
            
            # Varyasyonlar
            if random.choice([True, False]):
                variations_data = [
                    ('Color', 'Red', 0),
                    ('Color', 'Blue', 5),
                    ('Color', 'Green', 10),
                    ('Size', 'S', 0),
                    ('Size', 'M', 5),
                    ('Size', 'L', 10),
                ]
                
                selected_variations = random.sample(variations_data, random.randint(1, 3))
                for var_name, var_value, price_adj in selected_variations:
                    Variation.objects.create(
                        product=product,
                        name=var_name,
                        value=var_value,
                        price_adjustment=price_adj,
                        sku=f'{product.slug}-{var_name[:1]}-{var_value}',
                        stock=random.randint(0, 50)
                    )
            
            products.append(product)
        
        # Adresler oluştur
        for user in users:
            Address.objects.create(
                user=user,
                first_name=user.first_name,
                last_name=user.last_name,
                address_line1=f'{random.randint(1, 999)} Main St',
                city='Anytown',
                state='CA',
                postal_code='12345',
                country='USA',
                phone=user.phone,
                is_default=True
            )
        
        # Siparişler oluştur
        for i in range(20):
            user = random.choice(users)
            address = user.addresses.first()
            
            order = Order.objects.create(
                user=user,
                billing_address=address,
                shipping_address=address,
                payment_method=random.choice(['stripe', 'paypal']),
                payment_status=random.choice([True, False]),
                status=random.choice(['pending', 'processing', 'completed']),
                subtotal=random.uniform(50, 500),
                tax_amount=random.uniform(5, 50),
                shipping_cost=random.uniform(0, 20),
                total=random.uniform(55, 570)
            )
            
            # Sipariş öğeleri
            for _ in range(random.randint(1, 5)):
                product = random.choice(products)
                variation = product.variations.first() if product.variations.exists() else None
                
                OrderItem.objects.create(
                    order=order,
                    product=product,
                    variation=variation,
                    product_name=product.name,
                    unit_price=product.final_price,
                    quantity=random.randint(1, 3),
                    total_price=product.final_price * random.randint(1, 3)
                )
        
        # Analitik verileri oluştur
        for i in range(30):
            date = timezone.now().date() - timedelta(days=i)
            
            Analytics.objects.create(
                date=date,
                total_users=User.objects.filter(date_joined__date__lte=date).count(),
                new_users=User.objects.filter(date_joined__date=date).count(),
                active_users=User.objects.filter(last_login__date=date).count(),
                total_products=Product.objects.filter(created_at__date__lte=date).count(),
                total_views=random.randint(100, 1000),
                orders_count=Order.objects.filter(created_at__date=date).count(),
                total_revenue=random.uniform(1000, 10000),
                digital_orders=Order.objects.filter(
                    created_at__date=date,
                    items__product__product_type='digital'
                ).distinct().count()
            )
        
        self.stdout.write(self.style.SUCCESS('Demo data created successfully!'))