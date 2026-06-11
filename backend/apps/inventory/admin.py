from django.contrib import admin
from .models import Warehouse, InventoryLog


class InventoryLogInline(admin.TabularInline):
    model = InventoryLog
    extra = 0
    readonly_fields = ['action', 'quantity_change', 'stock_after', 'note', 'created_at']
    fields = ['action', 'quantity_change', 'stock_after', 'note', 'created_at']


@admin.register(Warehouse)
class WarehouseAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'city', 'pincode', 'staff_count', 'capacity_total', 'is_active', 'created_at']
    list_filter = ['is_active', 'city', 'created_at']
    search_fields = ['name', 'city', 'pincode', 'location', 'contact_phone']
    readonly_fields = ['created_at']
    ordering = ['name']


@admin.register(InventoryLog)
class InventoryLogAdmin(admin.ModelAdmin):
    list_display = ['id', 'product', 'action', 'quantity_change', 'stock_after', 'note', 'created_at']
    list_filter = ['action', 'created_at']
    search_fields = ['product__name', 'note']
    readonly_fields = ['created_at']
    ordering = ['-created_at']
