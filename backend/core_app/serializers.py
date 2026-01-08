from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import *
from django.utils import timezone
from datetime import timedelta

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 
                 'is_vendor', 'phone', 'date_joined', 'last_login')
        read_only_fields = ('date_joined', 'last_login')

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)
    
    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'password_confirm', 
                 'first_name', 'last_name', 'phone')
    
    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return data
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone=validated_data.get('phone', '')
        )
        return user

class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)
    
    def validate(self, data):
        user = authenticate(username=data['username'], password=data['password'])
        if not user:
            raise serializers.ValidationError("Invalid credentials")
        if not user.is_active:
            raise serializers.ValidationError("Account is disabled")
        data['user'] = user
        return data

class CategorySerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()
    product_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'description', 'image', 
                 'parent', 'children', 'product_count', 'is_active')
    
    def get_children(self, obj):
        children = obj.children.filter(is_active=True)
        return CategorySerializer(children, many=True).data
    
    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()

class VariationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Variation
        fields = ('id', 'name', 'value', 'price_adjustment', 'sku', 'stock', 'is_active')

class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ('id', 'image', 'alt_text', 'is_primary', 'order')

class ProductVideoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVideo
        fields = ('id', 'video_url', 'thumbnail', 'title', 'order')

class ProductAttributeSerializer(serializers.ModelSerializer):
    attribute_name = serializers.CharField(source='attribute.name')
    
    class Meta:
        model = ProductAttribute
        fields = ('id', 'attribute_name', 'value')

class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    primary_image = serializers.SerializerMethodField()
    final_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    in_stock = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = Product
        fields = ('id', 'name', 'slug', 'short_description', 'final_price',
                 'base_price', 'discount_price', 'category_name', 'primary_image',
                 'is_featured', 'in_stock', 'product_type', 'view_count')
    
    def get_primary_image(self, obj):
        primary = obj.images.filter(is_primary=True).first()
        if primary and primary.image:
            # GÜVENLİ KONTROL EKLEYİN
            if 'request' in self.context:
                return self.context['request'].build_absolute_uri(primary.image.url)
            return primary.image.url
        
        first = obj.images.first()
        if first and first.image:
            # GÜVENLİ KONTROL EKLEYİN
            if 'request' in self.context:
                return self.context['request'].build_absolute_uri(first.image.url)
            return first.image.url
        
        return None
class ProductDetailSerializer(ProductListSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    videos = ProductVideoSerializer(many=True, read_only=True)
    variations = VariationSerializer(many=True, read_only=True)
    attributes = ProductAttributeSerializer(many=True, read_only=True)
    
    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + (
            'description', 'images', 'videos', 'variations', 'attributes',
            'stock_quantity', 'tax_rate', 'download_limit', 'download_expiry_days',
            'meta_title', 'meta_description', 'meta_keywords', 'purchase_count',
            'added_to_cart_count', 'created_at'
        )

class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = ('id', 'first_name', 'last_name', 'company', 'address_line1',
                 'address_line2', 'city', 'state', 'postal_code', 'country',
                 'phone', 'is_default')
    
    def validate(self, data):
        # Eğer bu adres default olarak işaretleniyorsa, diğer adreslerin default'unu kaldır
        if data.get('is_default', False):
            if self.instance and self.instance.user:
                Address.objects.filter(user=self.instance.user).update(is_default=False)
        return data

class CartItemSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)
    variation = VariationSerializer(read_only=True)
    unit_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = CartItem
        fields = ('id', 'product', 'variation', 'quantity', 'unit_price', 'total_price')

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    item_count = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Cart
        fields = ('id', 'items', 'total_price', 'item_count', 'created_at', 'updated_at')

class AddToCartSerializer(serializers.Serializer):
    product_id = serializers.UUIDField()
    variation_id = serializers.UUIDField(required=False, allow_null=True)
    quantity = serializers.IntegerField(default=1, min_value=1)
    
    def validate(self, data):
        try:
            product = Product.objects.get(id=data['product_id'], is_active=True)
            data['product'] = product
            
            if data.get('variation_id'):
                try:
                    variation = Variation.objects.get(id=data['variation_id'], product=product, is_active=True)
                    data['variation'] = variation
                    
                    # Varyasyon stok kontrolü
                    if variation.stock < data['quantity']:
                        raise serializers.ValidationError(f"Insufficient stock for variation. Available: {variation.stock}")
                except Variation.DoesNotExist:
                    raise serializers.ValidationError("Invalid variation")
            else:
                # Fiziksel ürün stok kontrolü
                if product.product_type == 'physical' and product.stock_quantity < data['quantity']:
                    raise serializers.ValidationError(f"Insufficient stock. Available: {product.stock_quantity}")
            
            return data
        except Product.DoesNotExist:
            raise serializers.ValidationError("Product not found")

class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(read_only=True)
    
    class Meta:
        model = OrderItem
        fields = ('id', 'product_name', 'unit_price', 'quantity', 'total_price',
                 'download_key', 'downloads_remaining', 'download_expiry')

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    billing_address = AddressSerializer(read_only=True)
    shipping_address = AddressSerializer(read_only=True)
    
    class Meta:
        model = Order
        fields = ('id', 'order_number', 'status', 'payment_method', 'payment_status',
                 'subtotal', 'tax_amount', 'shipping_cost', 'discount_amount', 'total',
                 'items', 'billing_address', 'shipping_address', 'notes',
                 'digital_delivery_sent', 'created_at')

class CreateOrderSerializer(serializers.Serializer):
    billing_address_id = serializers.UUIDField()
    shipping_address_id = serializers.UUIDField(required=False)
    payment_method = serializers.ChoiceField(choices=Order.PaymentMethod.choices)
    notes = serializers.CharField(required=False, allow_blank=True)
    
    def validate(self, data):
        user = self.context['request'].user
        
        # Billing address kontrolü
        try:
            billing_address = Address.objects.get(id=data['billing_address_id'], user=user)
            data['billing_address'] = billing_address
        except Address.DoesNotExist:
            raise serializers.ValidationError("Invalid billing address")
        
        # Shipping address (eğer verilmediyse billing kullan)
        if data.get('shipping_address_id'):
            try:
                shipping_address = Address.objects.get(id=data['shipping_address_id'], user=user)
                data['shipping_address'] = shipping_address
            except Address.DoesNotExist:
                raise serializers.ValidationError("Invalid shipping address")
        else:
            data['shipping_address'] = billing_address
        
        return data

class WishlistSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)
    
    class Meta:
        model = Wishlist
        fields = ('id', 'product', 'added_at')

class AnalyticsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Analytics
        fields = '__all__'

class DailyStatsSerializer(serializers.Serializer):
    date = serializers.DateField()
    orders_count = serializers.IntegerField()
    total_revenue = serializers.DecimalField(max_digits=15, decimal_places=2)
    new_users = serializers.IntegerField()
    product_views = serializers.IntegerField()

class TopProductSerializer(serializers.Serializer):
    product_id = serializers.UUIDField()
    product_name = serializers.CharField()
    views = serializers.IntegerField()
    purchases = serializers.IntegerField()
    added_to_cart = serializers.IntegerField()