from django.shortcuts import get_object_or_404

from rest_framework import generics

from apps.accounts.permissions import IsStaffUser

from .models import Product, ProductVariant
from .variant_management_serializers import VariantManagementSerializer


class ProductVariantListCreateView(generics.ListCreateAPIView):
    serializer_class = VariantManagementSerializer
    permission_classes = [IsStaffUser]

    def get_queryset(self):
        return ProductVariant.objects.filter(
            product_id=self.kwargs["product_id"]
        ).select_related("product")

    def perform_create(self, serializer):
        product = get_object_or_404(
            Product,
            pk=self.kwargs["product_id"],
        )

        serializer.save(product=product)


class ProductVariantDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = VariantManagementSerializer
    permission_classes = [IsStaffUser]

    queryset = ProductVariant.objects.select_related("product").all()
