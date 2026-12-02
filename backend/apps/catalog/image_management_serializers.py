from rest_framework import serializers

from .models import ProductImage


class ImageManagementSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source="product.name",
        read_only=True,
    )

    class Meta:
        model = ProductImage
        fields = (
            "id",
            "product",
            "product_name",
            "image",
            "alt_text",
            "is_primary",
            "created_at",
        )
        read_only_fields = (
            "id",
            "product",
            "product_name",
            "created_at",
        )

    def validate_image(self, value):
        max_size = 5 * 1024 * 1024

        if value.size > max_size:
            raise serializers.ValidationError(
                "Image size must not exceed 5 MB."
            )

        return value
