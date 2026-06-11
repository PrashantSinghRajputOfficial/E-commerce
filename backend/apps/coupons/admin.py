from django.contrib import admin
from .models import Coupon


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ['id', 'code', 'coupon_type', 'value', 'min_order_amount', 'used_count', 'max_uses', 'is_active', 'expiry_date', 'created_at']
    list_filter = ['coupon_type', 'is_active', 'expiry_date']
    search_fields = ['code']
    readonly_fields = ['used_count', 'created_at']
    ordering = ['-created_at']
