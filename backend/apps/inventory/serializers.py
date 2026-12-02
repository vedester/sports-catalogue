from rest_framework import serializers

from apps.catalog.models import Product, ProductVariant
from .models import Stock


class StockSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source="product.name",
        read_only=True,
        allow_null=True,
    )

    variant_sku = serializers.CharField(
        source="variant.sku",
        read_only=True,
        allow_null=True,
    )

    item_name = serializers.SerializerMethodField()

    class Meta:
        model = Stock
        fields = (
            "id",
            "product",
            "product_name",
            "variant",
            "variant_sku",
            "item_name",
            "quantity",
            "updated_at",
        )
        read_only_fields = ("id", "updated_at")

    def get_item_name(self, obj):
        if obj.variant:
            return f"{obj.variant.product.name} - {obj.variant.sku}"

        return obj.product.name

    def validate(self, attrs):
        product = attrs.get(
            "product",
            getattr(self.instance, "product", None),
        )

        variant = attrs.get(
            "variant",
            getattr(self.instance, "variant", None),
        )

        if bool(product) == bool(variant):
            raise serializers.ValidationError(
                "A stock record must belong to exactly one product or variant."
            )

        return attrs
