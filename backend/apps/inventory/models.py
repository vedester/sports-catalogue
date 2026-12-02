from django.db import models
from django.db.models import Q

from apps.catalog.models import Product, ProductVariant


class Stock(models.Model):
    product = models.OneToOneField(
        Product,
        on_delete=models.CASCADE,
        related_name="stock",
        null=True,
        blank=True,
    )

    variant = models.OneToOneField(
        ProductVariant,
        on_delete=models.CASCADE,
        related_name="stock",
        null=True,
        blank=True,
    )

    quantity = models.PositiveIntegerField(default=0)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(product__isnull=False, variant__isnull=True)
                    | Q(product__isnull=True, variant__isnull=False)
                ),
                name="stock_exactly_one_target",
            ),
        ]

    def __str__(self):
        target = self.variant or self.product
        return f"{target} - Stock: {self.quantity}"