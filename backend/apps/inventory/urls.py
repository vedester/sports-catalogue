

from django.urls import path

from .views import (
    StockListCreateView,
    StockDetailView,
)


urlpatterns = [
    path("stock/", StockListCreateView.as_view(), name="stock-list-create"),
    path(
        "stock/<int:pk>/",
        StockDetailView.as_view(),
        name="stock-detail",
    ),
]
