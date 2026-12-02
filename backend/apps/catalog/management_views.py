from rest_framework import generics
from rest_framework.parsers import (
    FormParser,
    JSONParser,
    MultiPartParser,
)

from apps.accounts.permissions import IsStaffUser

from .models import Category, Brand, Product
from .management_serializers import (
    CategoryManagementSerializer,
    BrandManagementSerializer,
    ProductManagementSerializer,
)



class CategoryManagementListCreateView(generics.ListCreateAPIView):
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategoryManagementSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]


class CategoryManagementDetailView(
    generics.RetrieveUpdateDestroyAPIView
):
    queryset = Category.objects.all()
    serializer_class = CategoryManagementSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]


class BrandManagementListCreateView(generics.ListCreateAPIView):
    queryset = Brand.objects.all().order_by("name")
    serializer_class = BrandManagementSerializer
    permission_classes = [IsStaffUser]


class BrandManagementDetailView(
    generics.RetrieveUpdateDestroyAPIView
):
    queryset = Brand.objects.all()
    serializer_class = BrandManagementSerializer
    permission_classes = [IsStaffUser]


class ProductManagementListCreateView(generics.ListCreateAPIView):
    serializer_class = ProductManagementSerializer
    permission_classes = [IsStaffUser]

    def get_queryset(self):
        from django.db.models import Q

        queryset = Product.objects.select_related(
            "category",
            "brand",
        ).prefetch_related(
            "variants__stock",
            "images",
        )

        search = self.request.query_params.get("search")

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(sku__icontains=search)
                | Q(description__icontains=search)
            )

        category = self.request.query_params.get("category")

        if category:
            queryset = queryset.filter(category__slug=category)

        brand = self.request.query_params.get("brand")

        if brand:
            queryset = queryset.filter(brand__slug=brand)

        publication = self.request.query_params.get("is_published")

        if publication in ("true", "false"):
            queryset = queryset.filter(
                is_published=(publication == "true")
            )

        return queryset.order_by("-created_at")


class ProductManagementDetailView(
    generics.RetrieveUpdateDestroyAPIView
):
    serializer_class = ProductManagementSerializer
    permission_classes = [IsStaffUser]

    queryset = Product.objects.select_related(
        "category",
        "brand",
    ).prefetch_related(
        "variants__stock",
        "images",
    )
