
from rest_framework.exceptions import ValidationError
from rest_framework import generics
from rest_framework.parsers import (
    FormParser,
    JSONParser,
    MultiPartParser,
)

from apps.accounts.permissions import IsStaffUser

from .models import Collection, ProductCollection
from .collection_serializers import CollectionManagementSerializer,ProductCollectionManagementSerializer


class CollectionManagementListCreateView(
    generics.ListCreateAPIView
):
    serializer_class = CollectionManagementSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    queryset = Collection.objects.all().order_by(
        "sort_order",
        "name",
    )


class CollectionManagementDetailView(
    generics.RetrieveUpdateDestroyAPIView
):
    serializer_class = CollectionManagementSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    queryset = Collection.objects.all()


class CollectionProductListCreateView(generics.ListCreateAPIView):
    serializer_class = ProductCollectionManagementSerializer
    permission_classes = [IsStaffUser]

    def get_collection(self):
        try:
            return Collection.objects.get(pk=self.kwargs["collection_id"])
        except Collection.DoesNotExist:
            raise ValidationError(
                {"collection": "The requested collection does not exist."}
            )

    def get_queryset(self):
        return ProductCollection.objects.filter(
            collection_id=self.kwargs["collection_id"]
        ).select_related(
            "product",
            "collection",
        ).order_by(
            "sort_order",
            "id",
        )

    def perform_create(self, serializer):
        collection = self.get_collection()
        product = serializer.validated_data["product"]

        if ProductCollection.objects.filter(
            product=product,
            collection=collection,
        ).exists():
            raise ValidationError(
                {"product": "This product is already assigned to this collection."}
            )

        serializer.save(collection=collection)


class CollectionProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProductCollectionManagementSerializer
    permission_classes = [IsStaffUser]

    queryset = ProductCollection.objects.select_related(
        "product",
        "collection",
    )
