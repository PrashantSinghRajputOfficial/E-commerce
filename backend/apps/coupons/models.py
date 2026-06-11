from django.db import models
from django.utils import timezone


class Coupon(models.Model):
    TYPE_CHOICES = [
        ('percentage', 'Percentage'),
        ('flat',       'Flat Amount'),
        ('freeship',   'Free Shipping'),
    ]

    code = models.CharField(max_length=50, unique=True, db_index=True)
    coupon_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='percentage')
    value = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    min_order_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    max_uses = models.PositiveIntegerField(null=True, blank=True)
    used_count = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    is_public = models.BooleanField(default=True, help_text="Public coupons are visible to all customers. Private coupons must be applied manually.")
    expiry_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.code

    @property
    def is_valid(self):
        if not self.is_active:
            return False
        if self.expiry_date and self.expiry_date < timezone.now().date():
            return False
        if self.max_uses and self.used_count >= self.max_uses:
            return False
        return True

    def calculate_discount(self, order_total):
        if not self.is_valid:
            return 0
        if order_total < self.min_order_amount:
            return 0
        if self.coupon_type == 'percentage':
            return round(order_total * self.value / 100, 2)
        if self.coupon_type == 'flat':
            return min(self.value, order_total)
        return 0   # freeship — handled separately
