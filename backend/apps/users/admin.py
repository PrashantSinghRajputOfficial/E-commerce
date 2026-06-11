from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from apps.addresses.models import Address
from .models import User


class AddressInline(admin.TabularInline):
    model = Address
    extra = 0
    readonly_fields = ['created_at', 'updated_at']
    fields = ['full_name', 'address_type', 'city', 'state', 'is_default', 'created_at']


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    inlines = [AddressInline]
    list_display = ['id', 'username', 'email', 'phone', 'role', 'is_active', 'is_staff', 'created_at']
    list_filter = ['role', 'is_active', 'is_staff', 'created_at']
    search_fields = ['username', 'email', 'phone', 'first_name', 'last_name']
    readonly_fields = ['created_at', 'last_login', 'date_joined']
    ordering = ['-created_at']

    fieldsets = BaseUserAdmin.fieldsets + (
        ('Extra Info', {'fields': ('role', 'phone', 'created_at')}),
    )
