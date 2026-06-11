from django.contrib import admin
from .models import Address


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = [
        'id', 'user', 'full_name', 'city', 'state',
        'address_type', 'is_default', 'created_at',
    ]
    list_filter = ['address_type', 'is_default', 'country', 'state']
    search_fields = ['user__username', 'user__email', 'full_name', 'city', 'postal_code']
    readonly_fields = ['created_at', 'updated_at']
    ordering = ['user', '-is_default', '-created_at']
