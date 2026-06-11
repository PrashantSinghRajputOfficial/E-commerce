from django.db import models


class Category(models.Model):

    name = models.CharField(max_length=255)

    slug = models.SlugField(unique=True)

    is_featured = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name