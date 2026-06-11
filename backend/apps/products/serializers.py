from rest_framework import serializers
from django.db.models import Avg, Count
from apps.categories.models import Category
from apps.categories.serializers import CategorySerializer
from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        source='category',
        write_only=True
    )
    is_in_stock = serializers.SerializerMethodField()
    avg_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'description',
            'material', 'color', 'status',
            'price', 'discount_price',
            'stock', 'is_in_stock',
            'image', 'is_featured',
            'category', 'category_id',
            'avg_rating', 'review_count',
            'display_section',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def get_is_in_stock(self, obj):
        return obj.stock > 0

    def get_avg_rating(self, obj):
        result = obj.reviews.filter(status='approved').aggregate(avg=Avg('rating'))
        avg = result['avg']
        return round(float(avg), 1) if avg else 0.0

    def get_review_count(self, obj):
        return obj.reviews.filter(status='approved').count()
