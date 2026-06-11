from django.db import models

from apps.categories.models import Category


class Product(models.Model):

    STATUS_CHOICES = [
        ('Active', 'Active'),
        ('Draft', 'Draft'),
        ('Archived', 'Archived'),
    ]

    name = models.CharField(max_length=255)

    slug = models.SlugField(unique=True)

    description = models.TextField()

    material = models.CharField(max_length=255, blank=True, null=True)

    color = models.CharField(max_length=100, blank=True, null=True)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Draft'
    )

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    discount_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        blank=True,
        null=True
    )

    stock = models.PositiveIntegerField(default=0)

    image = models.URLField(
        blank=True,
        null=True
    )

    is_featured = models.BooleanField(default=False)

    SECTION_CHOICES = [
        ('all', 'All (Collections)'),
        ('heritage', 'Heritage'),
        ('everyday', 'Everyday'),
        ('bridal', 'Bridal'),
        ('solid-gold', 'Solid Gold'),
    ]
    display_section = models.CharField(
        max_length=20,
        choices=SECTION_CHOICES,
        default='all',
        blank=True,
    )

    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name='products'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name