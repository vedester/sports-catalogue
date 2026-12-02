from django.db.models import Q

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import Stock
from .serializers import StockSerializer
from .permissions import IsActiveStaff


class StockListCreateView(generics.ListCreateAPIView):
    serializer_class = StockSerializer
    permission_classes = [IsAuthenticated, IsActiveStaff]

    def get_queryset(self):
        queryset = Stock.objects.select_related(
            "product",
            "variant",
            "variant__product",
        )

        product_id = self.request.query_params.get("product")
        variant_id = self.request.query_params.get("variant")
        search = self.request.query_params.get("search")

        if product_id:
            queryset = queryset.filter(product_id=product_id)

        if variant_id:
            queryset = queryset.filter(variant_id=variant_id)

        if search:
            queryset = queryset.filter(
                Q(product__name__icontains=search)
                | Q(variant__product__name__icontains=search)
                | Q(variant__sku__icontains=search)
            )

        return queryset.order_by("-updated_at")


class StockDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = StockSerializer
    permission_classes = [IsAuthenticated, IsActiveStaff]

    queryset = Stock.objects.select_related(
        "product",
        "variant",
        "variant__product",
    )
