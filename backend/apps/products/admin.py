from django.contrib import admin
from apps.reviews.models import Review
from apps.inventory.models import InventoryLog
from .models import Product


class ReviewInline(admin.TabularInline):
    model = Review
    extra = 0
    readonly_fields = ['user', 'rating', 'status', 'created_at']
    fields = ['user', 'rating', 'status', 'comment', 'created_at']


class InventoryLogInline(admin.TabularInline):
    model = InventoryLog
    extra = 0
    readonly_fields = ['action', 'quantity_change', 'stock_after', 'note', 'created_at']
    fields = ['action', 'quantity_change', 'stock_after', 'note', 'created_at']


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    inlines = [ReviewInline, InventoryLogInline]
    list_display = ['id', 'name', 'category', 'price', 'discount_price', 'stock', 'status', 'is_featured', 'created_at']
    list_filter = ['status', 'is_featured', 'category', 'created_at']
    search_fields = ['name', 'slug', 'material', 'color', 'category__name']
    readonly_fields = ['created_at']
    ordering = ['-created_at']
    prepopulated_fields = {'slug': ('name',)}
