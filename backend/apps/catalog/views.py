from django.db.models import Q
from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import Category, Brand, Product, Collection
from .serializers import (
    CategorySerializer,
    BrandSerializer,
    ProductSerializer,
    CollectionSerializer,
)


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.filter(
        is_active=True
    ).order_by("name")

    serializer_class = CategorySerializer
    permission_classes = [AllowAny]


class BrandListView(generics.ListAPIView):
    queryset = Brand.objects.filter(
        is_active=True
    ).order_by("name")

    serializer_class = BrandSerializer
    permission_classes = [AllowAny]

class CollectionListView(generics.ListAPIView):
    serializer_class = CollectionSerializer
    permission_classes = [AllowAny]

    queryset = Collection.objects.filter(
        is_active=True
    ).order_by(
        "sort_order",
        "name",
    )


class CollectionDetailView(generics.RetrieveAPIView):
    serializer_class = CollectionSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    queryset = Collection.objects.filter(
        is_active=True
    )

class ProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Product.objects.filter(
            is_published=True,
            category__is_active=True,
        ).filter(
            Q(brand__isnull=True) | Q(brand__is_active=True)
        ).select_related(
            "category",
            "brand",
        ).prefetch_related(
            "variants__stock",
            "images",
        )

        # Category filter: category slug
        category = self.request.query_params.get("category")

        if category:
            queryset = queryset.filter(
                category__slug=category
            )

        # Brand filter: brand slug
        brand = self.request.query_params.get("brand")

        if brand:
            queryset = queryset.filter(
                brand__slug=brand,
                brand__is_active=True,
            )

        # Collection filter: collection slug
        collection = self.request.query_params.get("collection")

        if collection:
            queryset = queryset.filter(
                collection_assignments__collection__slug=collection,
                collection_assignments__collection__is_active=True,
            ).distinct()

        # Search by product, brand, or category
        search = self.request.query_params.get("search")

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(description__icontains=search)
                | Q(brand__name__icontains=search)
                | Q(category__name__icontains=search)
            )

        # Featured products only
        featured = self.request.query_params.get("featured")

        if featured is not None:
            if featured.lower() == "true":
                queryset = queryset.filter(is_featured=True)
            elif featured.lower() == "false":
                queryset = queryset.filter(is_featured=False)

        return queryset.order_by("-created_at")


class ProductDetailView(generics.RetrieveAPIView):
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    queryset = Product.objects.filter(
        is_published=True,
        category__is_active=True,
    ).filter(
        Q(brand__isnull=True) | Q(brand__is_active=True)
    ).select_related(
        "category",
        "brand",
    ).prefetch_related(
        "variants__stock",
        "images",
    )