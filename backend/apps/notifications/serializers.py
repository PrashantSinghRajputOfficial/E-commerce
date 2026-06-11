from rest_framework import serializers
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    # Frontend-friendly aliases
    type = serializers.CharField(source='notif_type', read_only=True)
    read = serializers.BooleanField(source='is_read', read_only=True)
    description = serializers.CharField(source='message', read_only=True)

    class Meta:
        model = Notification
        fields = ['id', 'title', 'message', 'description', 'notif_type', 'type',
                  'is_read', 'read', 'created_at']
        read_only_fields = ['id', 'created_at']
