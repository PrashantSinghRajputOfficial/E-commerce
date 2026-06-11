from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('products', '0002_product_color_product_material_product_status'),
    ]

    operations = [
        migrations.AddField(
            model_name='product',
            name='display_section',
            field=models.CharField(
                blank=True,
                choices=[
                    ('all', 'All (Collections)'),
                    ('heritage', 'Heritage'),
                    ('everyday', 'Everyday'),
                    ('bridal', 'Bridal'),
                    ('solid-gold', 'Solid Gold'),
                ],
                default='all',
                max_length=20,
            ),
        ),
    ]
