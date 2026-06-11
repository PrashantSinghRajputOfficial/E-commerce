from rest_framework import serializers
from .models import Address


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            'id', 'full_name', 'phone', 'address_line_1', 'address_line_2',
            'city', 'state', 'postal_code', 'country', 'address_type',
            'is_default', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def _clear_other_defaults(self, user, exclude_id=None):
        """Remove is_default from all other addresses of this user."""
        qs = Address.objects.filter(user=user, is_default=True)
        if exclude_id:
            qs = qs.exclude(id=exclude_id)
        qs.update(is_default=False)

    def create(self, validated_data):
        user = self.context['request'].user
        if validated_data.get('is_default', False):
            self._clear_other_defaults(user)
        return Address.objects.create(user=user, **validated_data)

    def update(self, instance, validated_data):
        user = self.context['request'].user
        if validated_data.get('is_default', False):
            self._clear_other_defaults(user, exclude_id=instance.id)
        return super().update(instance, validated_data)
