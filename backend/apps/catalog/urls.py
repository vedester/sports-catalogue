from .storefront_settings_views import StorefrontSettingsView
from django.urls import path

from .views import (
    CategoryListView,
    BrandListView,
    CollectionListView,
    CollectionDetailView,
    ProductListView,
    ProductDetailView,
)


urlpatterns = [
    path(
        "settings/",
        StorefrontSettingsView.as_view(),
        name="storefront-settings",
    ),

    path(
        "categories/",
        CategoryListView.as_view(),
        name="category-list",
    ),
    path(
        "brands/",
        BrandListView.as_view(),
        name="brand-list",
    ),

        path(
        "collections/",
        CollectionListView.as_view(),
        name="collection-list",
    ),
    path(
        "collections/<slug:slug>/",
        CollectionDetailView.as_view(),
        name="collection-detail",
    ),

    path(
        "products/",
        ProductListView.as_view(),
        name="product-list",
    ),
    path(
        "products/<slug:slug>/",
        ProductDetailView.as_view(),
        name="product-detail",
    ),
]