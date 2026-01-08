from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import *

class CustomUserAdmin(UserAdmin):
    list_display = ('email', 'username', 'first_name', 'last_name', 'is_staff', 'is_vendor')
    list_filter = ('is_staff', 'is_superuser', 'is_vendor', 'is_active')
    fieldsets = (
        (None, {'fields': ('username', 'password')}),
        ('Personal info', {'fields': ('first_name', 'last_name', 'email', 'phone')}),
        ('Vendor info', {'fields': ('is_vendor', 'paypal_email', 'stripe_customer_id')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Important dates', {'fields': ('last_login', 'date_joined')}),
        ('Statistics', {'fields': ('total_spent', 'last_login_ip')}),
    )

class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1

class ProductVideoInline(admin.TabularInline):
    model = ProductVideo
    extra = 1

class VariationInline(admin.TabularInline):
    model = Variation
    extra = 1

class ProductAttributeInline(admin.TabularInline):
    model = ProductAttribute
    extra = 1

class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'product_type', 'base_price', 'discount_price', 'stock_quantity', 'is_active')
    list_filter = ('product_type', 'category', 'is_active', 'is_featured')
    search_fields = ('name', 'description')
    inlines = [ProductImageInline, ProductVideoInline, VariationInline, ProductAttributeInline]
    prepopulated_fields = {'slug': ('name',)}
    readonly_fields = ('view_count', 'purchase_count', 'added_to_cart_count')

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('product_name', 'unit_price', 'quantity', 'total_price')

class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'user', 'status', 'payment_method', 'total', 'created_at')
    list_filter = ('status', 'payment_method', 'payment_status')
    search_fields = ('order_number', 'user__email', 'user__username')
    readonly_fields = ('order_number', 'subtotal', 'tax_amount', 'total')
    inlines = [OrderItemInline]

class AnalyticsAdmin(admin.ModelAdmin):
    list_display = ('date', 'total_users', 'new_users', 'orders_count', 'total_revenue')
    list_filter = ('date',)
    readonly_fields = ('date',)

# Model kayıtları
admin.site.register(User, CustomUserAdmin)
admin.site.register(Category)
admin.site.register(Product, ProductAdmin)
admin.site.register(Order, OrderAdmin)
admin.site.register(Analytics, AnalyticsAdmin)
admin.site.register(Address)
admin.site.register(Cart)
admin.site.register(Wishlist)
admin.site.register(ProductView)
admin.site.register(SearchLog)
admin.site.register(Attribute)
admin.site.register(Variation)
admin.site.register(ProductAttribute)
admin.site.register(ProductImage)
admin.site.register(ProductVideo)