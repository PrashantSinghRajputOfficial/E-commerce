from django.db import models


class ShippingMethod(models.Model):
    name = models.CharField(max_length=100)
    carrier = models.CharField(max_length=100)
    estimated_days_min = models.PositiveIntegerField(default=3)
    estimated_days_max = models.PositiveIntegerField(default=7)
    cost = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    free_above = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True,
        help_text="Free shipping if order total exceeds this amount"
    )
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.name} ({self.carrier})"

    def get_cost(self, order_total):
        if self.free_above and order_total >= self.free_above:
            return 0
        return self.cost
