from rest_framework import serializers

from .models import Product, ProductVariant


class VariantManagementSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source="product.name",
        read_only=True,
    )

    class Meta:
        model = ProductVariant
        fields = (
            "id",
            "product",
            "product_name",
            "sku",
            "size",
            "color",
            "price",
            "created_at",
        )
        read_only_fields = ("id", "created_at")

    def validate_product(self, value):
        if not value:
            raise serializers.ValidationError(
                "A product must be selected."
            )

        return value
