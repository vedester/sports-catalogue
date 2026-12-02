from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from apps.accounts.permissions import IsStaffUser

from .models import Product, ProductImage
from .image_management_serializers import ImageManagementSerializer


class ProductImageListCreateView(generics.ListCreateAPIView):
    serializer_class = ImageManagementSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return ProductImage.objects.filter(
            product_id=self.kwargs["product_id"]
        ).select_related("product")

    def perform_create(self, serializer):
        product = get_object_or_404(
            Product,
            pk=self.kwargs["product_id"],
        )

        with transaction.atomic():
            image = serializer.save(product=product)

            if image.is_primary:
                ProductImage.objects.filter(
                    product=product
                ).exclude(pk=image.pk).update(is_primary=False)


class ProductImageDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ImageManagementSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    queryset = ProductImage.objects.select_related("product").all()

    def perform_update(self, serializer):
        instance = self.get_object()
        previous_file = instance.image

        with transaction.atomic():
            image = serializer.save()

            if image.is_primary:
                ProductImage.objects.filter(
                    product=image.product
                ).exclude(pk=image.pk).update(is_primary=False)

        if "image" in serializer.validated_data and previous_file != image.image:
            previous_file.delete(save=False)

    def perform_destroy(self, instance):
        image_file = instance.image
        instance.delete()
        image_file.delete(save=False)
