from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsStaffUser

from .models import Category, Collection, ProductImage


class MediaLibraryListView(APIView):
    """
    Return product, category and collection images
    in one staff-only media library.
    """

    permission_classes = [IsStaffUser]

    def get(self, request):
        media_items = []

        product_images = (
            ProductImage.objects
            .select_related("product")
            .order_by("-created_at")
        )

        for item in product_images:
            media_items.append({
                "id": f"product-{item.pk}",
                "type": "product",
                "image": item.image.url,
                "alt_text": item.alt_text or item.product.name,
                "is_primary": item.is_primary,
                "created_at": item.created_at,
                "owner_id": item.product_id,
                "owner_name": item.product.name,
                "owner_slug": item.product.slug,
            })

        categories = (
            Category.objects
            .exclude(image__isnull=True)
            .exclude(image="")
            .order_by("-created_at")
        )

        for category in categories:
            media_items.append({
                "id": f"category-{category.pk}",
                "type": "category",
                "image": category.image.url,
                "alt_text": category.name,
                "is_primary": None,
                "created_at": category.created_at,
                "owner_id": category.pk,
                "owner_name": category.name,
                "owner_slug": category.slug,
            })

        collections = (
            Collection.objects
            .exclude(image__isnull=True)
            .exclude(image="")
            .order_by("-created_at")
        )

        for collection in collections:
            media_items.append({
                "id": f"collection-{collection.pk}",
                "type": "collection",
                "image": collection.image.url,
                "alt_text": collection.name,
                "is_primary": None,
                "created_at": collection.created_at,
                "owner_id": collection.pk,
                "owner_name": collection.name,
                "owner_slug": collection.slug,
            })

        media_items.sort(
            key=lambda item: item["created_at"],
            reverse=True,
        )

        return Response(media_items)
