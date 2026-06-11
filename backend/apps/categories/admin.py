from django.contrib import admin
from .models import Category


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'slug', 'is_featured', 'created_at']
    list_filter = ['is_featured', 'created_at']
    search_fields = ['name', 'slug']
    readonly_fields = ['created_at']
    ordering = ['name']
    prepopulated_fields = {'slug': ('name',)}
