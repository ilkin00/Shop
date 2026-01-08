from rest_framework import viewsets, generics, status, filters
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Count, Sum, F, ExpressionWrapper, DecimalField
from django.db.models.functions import TruncDate
from django.utils import timezone
from datetime import timedelta, datetime
import uuid

from .models import *
from .serializers import *
from .filters import ProductFilter

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

class LoginView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            # JWT token oluşturma (simplejwt kullanılıyor)
            from rest_framework_simplejwt.tokens import RefreshToken
            refresh = RefreshToken.for_user(user)
            
            # Login istatistiği güncelle
            user.last_login = timezone.now()
            user.save()
            
            return Response({
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'user': UserSerializer(user).data
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.filter(is_active=True).select_related('category')
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ['name', 'description', 'short_description']
    ordering_fields = ['created_at', 'base_price', 'view_count', 'purchase_count']
    ordering = ['-created_at']
    lookup_field = 'slug'
    
    def get_serializer_class(self):
        if self.action == 'list':
            return ProductListSerializer
        return ProductDetailSerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminUser()]
        return [AllowAny()]
    
    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        
        # Ürün görüntüleme istatistiği
        view = ProductView.objects.create(
            product=instance,
            user=request.user if request.user.is_authenticated else None,
            session_key=request.session.session_key if request.session else None,
            ip_address=self.get_client_ip(request),
            user_agent=request.META.get('HTTP_USER_AGENT', '')
        )
        
        # Ürünün view count'unu güncelle
        instance.view_count = F('view_count') + 1
        instance.save(update_fields=['view_count'])
        instance.refresh_from_db()
        
        serializer = self.get_serializer(instance)
        return Response(serializer.data)
    
    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip
    
    @action(detail=True, methods=['post'])
    def add_to_cart_count(self, request, pk=None):
        product = self.get_object()
        product.added_to_cart_count = F('added_to_cart_count') + 1
        product.save(update_fields=['added_to_cart_count'])
        return Response({'status': 'count updated'})

class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'
    
    @action(detail=True, methods=['get'])
    def products(self, request, slug=None):
        category = self.get_object()
        products = Product.objects.filter(category=category, is_active=True)
        
        # Filtreleme
        filter_backend = ProductFilter()
        filtered_queryset = filter_backend.filter_queryset(request, products, self)
        
        # Sayfalama
        page = self.paginate_queryset(filtered_queryset)
        if page is not None:
            serializer = ProductListSerializer(page, many=True, context={'request': request})
            return self.get_paginated_response(serializer.data)
        
        serializer = ProductListSerializer(filtered_queryset, many=True, context={'request': request})
        return Response(serializer.data)

class CartViewSet(viewsets.ModelViewSet):
    serializer_class = CartSerializer
    permission_classes = [AllowAny]
    
    def get_queryset(self):
        if self.request.user.is_authenticated:
            return Cart.objects.filter(user=self.request.user)
        elif self.request.session.session_key:
            return Cart.objects.filter(session_key=self.request.session.session_key)
        return Cart.objects.none()
    
    def get_or_create_cart(self):
        if self.request.user.is_authenticated:
            cart, created = Cart.objects.get_or_create(user=self.request.user)
        else:
            if not self.request.session.session_key:
                self.request.session.create()
            cart, created = Cart.objects.get_or_create(session_key=self.request.session.session_key)
        return cart
    
    def list(self, request, *args, **kwargs):
        cart = self.get_or_create_cart()
        serializer = self.get_serializer(cart)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def add_item(self, request):
        serializer = AddToCartSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            cart = self.get_or_create_cart()
            product = serializer.validated_data['product']
            variation = serializer.validated_data.get('variation')
            quantity = serializer.validated_data['quantity']
            
            # Sepette bu ürün var mı kontrol et
            cart_item, created = CartItem.objects.get_or_create(
                cart=cart,
                product=product,
                variation=variation,
                defaults={'quantity': quantity}
            )
            
            if not created:
                cart_item.quantity += quantity
                cart_item.save()
            
            # Ürünün sepete eklenme sayısını güncelle
            product.added_to_cart_count = F('added_to_cart_count') + 1
            product.save(update_fields=['added_to_cart_count'])
            
            # CONTEXT'İ EKLEYİN - Bu satırı değiştirin
            return Response(CartItemSerializer(cart_item, context={'request': request}).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['post'])
    def update_item(self, request):
        item_id = request.data.get('item_id')
        quantity = request.data.get('quantity', 1)
        
        try:
            cart = self.get_or_create_cart()
            cart_item = CartItem.objects.get(id=item_id, cart=cart)
            
            if quantity <= 0:
                cart_item.delete()
            else:
                cart_item.quantity = quantity
                cart_item.save()
            
            # CONTEXT'İ EKLEYİN - Bu satırı değiştirin
            return Response(CartItemSerializer(cart_item, context={'request': request}).data)
        except CartItem.DoesNotExist:
            return Response({'error': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=False, methods=['post'])
    def remove_item(self, request):
        item_id = request.data.get('item_id')
        
        try:
            cart = self.get_or_create_cart()
            cart_item = CartItem.objects.get(id=item_id, cart=cart)
            cart_item.delete()
            return Response({'status': 'item removed'})
        except CartItem.DoesNotExist:
            return Response({'error': 'Item not found'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=False, methods=['post'])
    def clear(self, request):
        cart = self.get_or_create_cart()
        cart.items.all().delete()
        return Response({'status': 'cart cleared'})

class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)
    
    def create(self, request, *args, **kwargs):
        serializer = CreateOrderSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            cart = Cart.objects.filter(user=request.user).first()
            if not cart or not cart.items.exists():
                return Response({'error': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)
            
            # Sepet öğelerini kontrol et
            for item in cart.items.all():
                if item.product.product_type == 'physical':
                    if item.variation:
                        if item.variation.stock < item.quantity:
                            return Response({'error': f'Insufficient stock for {item.product.name}'}, 
                                          status=status.HTTP_400_BAD_REQUEST)
                    else:
                        if item.product.stock_quantity < item.quantity:
                            return Response({'error': f'Insufficient stock for {item.product.name}'}, 
                                          status=status.HTTP_400_BAD_REQUEST)
            
            # Sipariş oluştur
            order_data = serializer.validated_data
            order = Order.objects.create(
                user=request.user,
                billing_address=order_data['billing_address'],
                shipping_address=order_data['shipping_address'],
                payment_method=order_data['payment_method'],
                notes=order_data.get('notes', ''),
                subtotal=cart.total_price,
                tax_amount=cart.total_price * 0.18,  # %18 KDV (örnek)
                total=cart.total_price * 1.18
            )
            
            # Sipariş öğelerini oluştur
            for cart_item in cart.items.all():
                unit_price = cart_item.unit_price
                total_price = unit_price * cart_item.quantity
                
                order_item = OrderItem.objects.create(
                    order=order,
                    product=cart_item.product,
                    variation=cart_item.variation,
                    product_name=cart_item.product.name,
                    unit_price=unit_price,
                    quantity=cart_item.quantity,
                    total_price=total_price
                )
                
                # Dijital ürün için indirme bilgileri
                if cart_item.product.product_type == 'digital':
                    order_item.download_expiry = timezone.now() + timedelta(
                        days=cart_item.product.download_expiry_days
                    )
                    order_item.save()
                
                # Stok güncelle
                if cart_item.product.product_type == 'physical':
                    if cart_item.variation:
                        cart_item.variation.stock -= cart_item.quantity
                        cart_item.variation.save()
                    else:
                        cart_item.product.stock_quantity -= cart_item.quantity
                        cart_item.product.save()
                
                # Satış sayısını güncelle
                cart_item.product.purchase_count = F('purchase_count') + cart_item.quantity
                cart_item.product.save(update_fields=['purchase_count'])
            
            # Sepeti temizle
            cart.items.all().delete()
            
            # Analitik güncelle
            self.update_analytics(order)
            
            return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def update_analytics(self, order):
        today = timezone.now().date()
        analytics, created = Analytics.objects.get_or_create(date=today)
        
        analytics.orders_count += 1
        analytics.total_revenue += order.total
        
        if order.status == 'completed':
            analytics.completed_orders += 1
        
        if any(item.product.product_type == 'digital' for item in order.items.all()):
            analytics.digital_orders += 1
        
        analytics.save()
    
    @action(detail=True, methods=['post'])
    def payment_webhook(self, request, pk=None):
        # Ödeme sağlayıcı webhook'u
        order = self.get_object()
        payment_id = request.data.get('payment_id')
        payment_status = request.data.get('status')
        
        if payment_status == 'succeeded':
            order.payment_status = True
            order.status = 'processing'
            order.payment_id = payment_id
            order.save()
            
            # Dijital ürünleri e-posta ile gönder
            if any(item.product.product_type == 'digital' for item in order.items.all()):
                self.send_digital_products(order)
            
            return Response({'status': 'payment successful'})
        
        return Response({'error': 'payment failed'}, status=status.HTTP_400_BAD_REQUEST)
    
    def send_digital_products(self, order):
        # Burada e-posta gönderme işlemi yapılacak
        # Şimdilik placeholder
        order.digital_delivery_sent = True
        order.save()

class WishlistViewSet(viewsets.ModelViewSet):
    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user)
    
    def create(self, request, *args, **kwargs):
        product_id = request.data.get('product_id')
        
        try:
            product = Product.objects.get(id=product_id, is_active=True)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)
        
        wishlist_item, created = Wishlist.objects.get_or_create(
            user=request.user,
            product=product
        )
        
        if created:
            return Response(WishlistSerializer(wishlist_item).data, status=status.HTTP_201_CREATED)
        else:
            return Response({'error': 'Already in wishlist'}, status=status.HTTP_400_BAD_REQUEST)

class AnalyticsViewSet(viewsets.GenericViewSet):
    permission_classes = [IsAdminUser]
    
    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        # Toplam istatistikler
        total_stats = {
            'total_users': User.objects.count(),
            'total_products': Product.objects.count(),
            'total_orders': Order.objects.count(),
            'total_revenue': Order.objects.filter(payment_status=True).aggregate(
                Sum('total')
            )['total__sum'] or 0,
            'active_users': User.objects.filter(
                last_login__gte=timezone.now() - timedelta(days=30)
            ).count(),
        }
        
        return Response(total_stats)
    
    @action(detail=False, methods=['get'])
    def daily_stats(self, request):
        days = int(request.query_params.get('days', 30))
        
        # Günlük istatistikler
        daily_stats = Analytics.objects.filter(
            date__gte=timezone.now().date() - timedelta(days=days)
        ).order_by('date')
        
        serializer = AnalyticsSerializer(daily_stats, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def top_products(self, request):
        limit = int(request.query_params.get('limit', 10))
        
        top_products = Product.objects.annotate(
            conversion_rate=ExpressionWrapper(
                F('purchase_count') * 100.0 / F('view_count'),
                output_field=DecimalField()
            ) if F('view_count') > 0 else 0
        ).order_by('-purchase_count')[:limit]
        
        data = []
        for product in top_products:
            data.append({
                'product_id': product.id,
                'product_name': product.name,
                'views': product.view_count,
                'purchases': product.purchase_count,
                'added_to_cart': product.added_to_cart_count,
                'conversion_rate': float(product.conversion_rate) if hasattr(product, 'conversion_rate') else 0
            })
        
        return Response(data)
    
    @action(detail=False, methods=['get'])
    def sales_by_category(self, request):
        # Kategoriye göre satışlar
        categories = Category.objects.annotate(
            total_sales=Sum('products__purchase_count'),
            total_revenue=Sum('products__purchase_count') * F('products__base_price')
        ).filter(total_sales__gt=0)
        
        data = []
        for category in categories:
            data.append({
                'category_name': category.name,
                'total_sales': category.total_sales or 0,
                'total_revenue': category.total_revenue or 0
            })
        
        return Response(data)

class SearchView(APIView):
    permission_classes = [AllowAny]
    
    def get(self, request):
        query = request.query_params.get('q', '')
        if not query:
            return Response([])
        
        # Arama logu
        if request.user.is_authenticated:
            user = request.user
            session_key = None
        else:
            user = None
            session_key = request.session.session_key
        
        results = Product.objects.filter(
            Q(name__icontains=query) |
            Q(description__icontains=query) |
            Q(short_description__icontains=query) |
            Q(category__name__icontains=query)
        ).filter(is_active=True)
        
        # Log kaydı
        SearchLog.objects.create(
            query=query,
            user=user,
            session_key=session_key,
            results_count=results.count()
        )
        
        serializer = ProductListSerializer(results, many=True, context={'request': request})
        return Response(serializer.data)