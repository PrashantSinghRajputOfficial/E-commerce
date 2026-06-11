from rest_framework import serializers
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    user_full_name = serializers.SerializerMethodField()
    user_initial = serializers.SerializerMethodField()
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_image = serializers.CharField(source='product.image', read_only=True)

    class Meta:
        model = Review
        fields = [
            'id', 'product', 'product_name', 'product_image',
            'username', 'user_full_name', 'user_initial',
            'rating', 'comment', 'status', 'created_at',
        ]
        read_only_fields = ['id', 'username', 'user_full_name', 'user_initial',
                            'product_name', 'product_image', 'created_at']

    def get_user_full_name(self, obj):
        u = obj.user
        full = f"{u.first_name} {u.last_name}".strip()
        return full if full else u.username

    def get_user_initial(self, obj):
        u = obj.user
        name = f"{u.first_name} {u.last_name}".strip() or u.username
        return name[0].upper() if name else "P"
