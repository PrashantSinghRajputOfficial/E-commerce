from django.contrib import admin
from .models import Order, OrderItem, Return


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ['product', 'product_name', 'price', 'quantity', 'size', 'total_price']
    fields = ['product', 'product_name', 'price', 'quantity', 'size', 'total_price']


class ReturnInline(admin.TabularInline):
    model = Return
    extra = 0
    readonly_fields = ['user', 'reason', 'status', 'refund_amount', 'created_at']
    fields = ['user', 'reason', 'status', 'refund_amount', 'admin_note', 'created_at']


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    inlines = [OrderItemInline, ReturnInline]
    list_display = ['id', 'user', 'full_name', 'status', 'payment_method', 'is_paid', 'subtotal', 'total', 'created_at']
    list_filter = ['status', 'is_paid', 'payment_method', 'created_at']
    search_fields = ['user__username', 'user__email', 'full_name', 'phone', 'city', 'payment_id']
    readonly_fields = ['created_at', 'updated_at']
    ordering = ['-created_at']


@admin.register(Return)
class ReturnAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'order', 'reason', 'status', 'refund_amount', 'created_at']
    list_filter = ['status', 'reason', 'created_at']
    search_fields = ['user__username', 'user__email', 'order__id']
    readonly_fields = ['created_at', 'updated_at']
    ordering = ['-created_at']
