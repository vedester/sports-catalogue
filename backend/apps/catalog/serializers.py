from rest_framework import serializers

from .models import (
    Category,
    Brand,
    Product,
    ProductVariant,
    ProductImage,
    Collection,
)


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = "__all__"


class ProductVariantSerializer(serializers.ModelSerializer):
    stock_quantity = serializers.IntegerField(
        source="stock.quantity",
        read_only=True,
    )

    class Meta:
        model = ProductVariant
        fields = (
            "id",
            "product",
            "sku",
            "size",
            "color",
            "price",
            "created_at",
            "stock_quantity",
        )


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = (
            "id",
            "image",
            "alt_text",
            "is_primary",
            "created_at",
        )


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    brand = BrandSerializer(read_only=True)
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
            "brand",
            "variants",
            "images",
            "price",
            "is_featured",
            "is_published",
            "created_at",
            "updated_at",
        )


class CollectionSerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    def get_product_count(self, obj):
        if not obj.pk:
            return 0

        return obj.product_assignments.count()

    class Meta:
        model = Collection
        fields = (
            "id",
            "name",
            "slug",
            "description",
            "image",
            "show_on_homepage",
            "sort_order",
            "product_count",
        )