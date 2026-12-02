from django.urls import path

from .management_views import (
    CategoryManagementListCreateView,
    CategoryManagementDetailView,
    BrandManagementListCreateView,
    BrandManagementDetailView,
    ProductManagementListCreateView,
    ProductManagementDetailView,
)

from .media_management_views import MediaLibraryListView

from .collection_management_views import (
    CollectionManagementListCreateView,
    CollectionManagementDetailView,
     CollectionProductListCreateView,
    CollectionProductDetailView,
)


urlpatterns = [
    path(
        "categories/",
        CategoryManagementListCreateView.as_view(),
        name="manage-category-list",
    ),
    path(
        "categories/<int:pk>/",
        CategoryManagementDetailView.as_view(),
        name="manage-category-detail",
    ),
    path(
        "brands/",
        BrandManagementListCreateView.as_view(),
        name="manage-brand-list",
    ),
    path(
        "brands/<int:pk>/",
        BrandManagementDetailView.as_view(),
        name="manage-brand-detail",
    ),
    path(
        "products/",
        ProductManagementListCreateView.as_view(),
        name="manage-product-list",
    ),
    path(
        "products/<int:pk>/",
        ProductManagementDetailView.as_view(),
        name="manage-product-detail",
    ),

    path(
        "media/",
        MediaLibraryListView.as_view(),
        name="manage-media-library",
    ),

        path(
        "collections/",
        CollectionManagementListCreateView.as_view(),
        name="manage-collection-list",
    ),
    path(
        "collections/<int:pk>/",
        CollectionManagementDetailView.as_view(),
        name="manage-collection-detail",
    ),
        path(
        "collections/<int:collection_id>/products/",
        CollectionProductListCreateView.as_view(),
        name="manage-collection-products",
    ),
    path(
        "collection-products/<int:pk>/",
        CollectionProductDetailView.as_view(),
        name="manage-collection-product-detail",
    ),

]
from .variant_management_views import (
    ProductVariantListCreateView,
    ProductVariantDetailView,
)

urlpatterns += [
    path(
        "products/<int:product_id>/variants/",
        ProductVariantListCreateView.as_view(),
        name="manage-product-variants",
    ),
    path(
        "variants/<int:pk>/",
        ProductVariantDetailView.as_view(),
        name="manage-variant-detail",
    ),
]

from .image_management_views import (
    ProductImageListCreateView,
    ProductImageDetailView,
)

urlpatterns += [
    path(
        "products/<int:product_id>/images/",
        ProductImageListCreateView.as_view(),
        name="manage-product-images",
    ),
    path(
        "images/<int:pk>/",
        ProductImageDetailView.as_view(),
        name="manage-image-detail",
    ),
]


from .store_settings_management_views import (
    StoreSettingsManagementView,
)

urlpatterns += [
    path(
        "settings/",
        StoreSettingsManagementView.as_view(),
        name="manage-store-settings",
    ),
]
