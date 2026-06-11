from django.contrib import admin
from .models import ShippingMethod


@admin.register(ShippingMethod)
class ShippingMethodAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'carrier', 'cost', 'free_above', 'estimated_days_min', 'estimated_days_max', 'is_active']
    list_filter = ['is_active', 'carrier']
    search_fields = ['name', 'carrier']
    ordering = ['name']
