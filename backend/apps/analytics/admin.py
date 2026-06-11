from django.contrib import admin
from .models import VisitorSession


@admin.register(VisitorSession)
class VisitorSessionAdmin(admin.ModelAdmin):
    list_display = ['session_id_short', 'ip_address', 'is_converted', 'converted_order', 'visited_at']
    list_filter = ['is_converted', 'visited_at']
    search_fields = ['session_id', 'ip_address']
    readonly_fields = ['session_id', 'ip_address', 'user_agent', 'visited_at', 'converted_order']
    ordering = ['-visited_at']

    def session_id_short(self, obj):
        return obj.session_id[:16] + '…'
    session_id_short.short_description = 'Session ID'
