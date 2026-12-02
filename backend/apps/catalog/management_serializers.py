from rest_framework import serializers

from .models import Category, Brand, Product
from .serializers import (
    ProductVariantSerializer,
    ProductImageSerializer,
)


class CategoryManagementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = (
            "id",
            "name",
            "slug",
            "description",
            "image",
            "is_active",
            "created_at",
        )
        read_only_fields = ("id", "created_at")


class BrandManagementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = (
            "id",
            "name",
            "slug",
            "description",
            "is_active",
            "created_at",
        )
        read_only_fields = ("id", "created_at")


class ProductManagementSerializer(serializers.ModelSerializer):
    category = CategoryManagementSerializer(read_only=True)
    brand = BrandManagementSerializer(read_only=True)

    category_id = serializers.PrimaryKeyRelatedField(
        source="category",
        queryset=Category.objects.all(),
        write_only=True,
    )

    brand_id = serializers.PrimaryKeyRelatedField(
        source="brand",
        queryset=Brand.objects.all(),
        write_only=True,
        required=False,
        allow_null=True,
    )

    variants = ProductVariantSerializer(many=True, read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = (
            "id",
            "name",
            "slug",
            "sku",
            "description",
            "category",
            "category_id",
            "brand",
            "brand_id",
            "variants",
            "images",
            "price",
            "is_featured",
            "is_published",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
            "variants",
            "images",
        )

    def validate(self, attrs):
        category = attrs.get(
            "category",
            getattr(self.instance, "category", None),
        )

        brand = attrs.get(
            "brand",
            getattr(self.instance, "brand", None),
        )

        is_published = attrs.get(
            "is_published",
            getattr(self.instance, "is_published", False),
        )

        if is_published and category and not category.is_active:
            raise serializers.ValidationError({
                "category_id": (
                    "A product cannot be published under an inactive category."
                )
            })

        if is_published and brand and not brand.is_active:
            raise serializers.ValidationError({
                "brand_id": (
                    "A product cannot be published under an inactive brand."
                )
            })

        return attrs
