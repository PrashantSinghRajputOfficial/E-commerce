from rest_framework import serializers
from .models import InventoryLog, Warehouse
from apps.products.models import Product


class WarehouseSerializer(serializers.ModelSerializer):
    capacity_used = serializers.SerializerMethodField()

    class Meta:
        model = Warehouse
        fields = ['id', 'name', 'location', 'city', 'pincode',
                  'contact_phone', 'staff_count', 'capacity_total', 
                  'capacity_used', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at', 'capacity_used']

    def get_capacity_used(self, obj):
        # Static mock for now, could be calculated based on related inventory
        return 12 


class LowStockProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ['id', 'name', 'slug', 'stock']


class InventoryLogSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = InventoryLog
        fields = ['id', 'product', 'product_name', 'action',
                  'quantity_change', 'stock_after', 'note', 'created_at']
        read_only_fields = ['id', 'stock_after', 'created_at']


class StockUpdateSerializer(serializers.Serializer):
    product_id = serializers.PrimaryKeyRelatedField(queryset=Product.objects.all())
    action = serializers.ChoiceField(choices=['restock', 'adjust'])
    quantity = serializers.IntegerField()
    note = serializers.CharField(required=False, default='')
