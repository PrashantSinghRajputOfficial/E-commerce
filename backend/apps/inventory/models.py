from django.db import models
from apps.products.models import Product


class Warehouse(models.Model):
    name = models.CharField(max_length=200)
    location = models.CharField(max_length=300)
    city = models.CharField(max_length=100)
    pincode = models.CharField(max_length=10)
    contact_phone = models.CharField(max_length=15, blank=True)
    staff_count = models.PositiveIntegerField(default=0)
    capacity_total = models.PositiveIntegerField(default=10000)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} — {self.city}"


class InventoryLog(models.Model):
    ACTION_CHOICES = [
        ('restock',  'Restock'),
        ('sale',     'Sale'),
        ('return',   'Return'),
        ('adjust',   'Manual Adjustment'),
    ]

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='inventory_logs')
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    quantity_change = models.IntegerField()          # positive = added, negative = removed
    stock_after = models.PositiveIntegerField()
    note = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.product.name} | {self.action} | {self.quantity_change:+d}"
