
from rest_framework import serializers

from .models import Collection, ProductCollection, Product


class CollectionManagementSerializer(serializers.ModelSerializer):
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
            "is_active",
            "show_on_homepage",
            "sort_order",
            "product_count",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "product_count",
            "created_at",
            "updated_at",
        )


class ProductCollectionManagementSerializer(serializers.ModelSerializer):
    product = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(),
    )

    collection = serializers.PrimaryKeyRelatedField(
        queryset=Collection.objects.all(),
        required=False,
    )

    product_name = serializers.CharField(
        source="product.name",
        read_only=True,
    )

    collection_name = serializers.CharField(
        source="collection.name",
        read_only=True,
    )

    class Meta:
        model = ProductCollection
        validators=[]
        fields = (
            "id",
            "product",
            "product_name",
            "collection",
            "collection_name",
            "sort_order",
            "is_featured",
            "created_at",
        )
        read_only_fields = (
            "id",
            "product_name",
            "collection_name",
            "created_at",
        )

    def validate(self, attrs):
        product = attrs.get(
            "product",
            getattr(self.instance, "product", None),
        )

        collection = attrs.get(
            "collection",
            getattr(self.instance, "collection", None),
        )

        if product and collection:
            existing = ProductCollection.objects.filter(
                product=product,
                collection=collection,
            )

            if self.instance:
                existing = existing.exclude(pk=self.instance.pk)

            if existing.exists():
                raise serializers.ValidationError(
                    "This product is already assigned to this collection."
                )

        return attrs
