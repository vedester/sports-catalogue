from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static


urlpatterns = [
    path("admin/", admin.site.urls),

# Public  storefront API
    path(
        "api/v1/",
        include("apps.catalog.urls"),
    ),


    # CMS management API
    path(
        "api/v1/manage/",
        include("apps.catalog.management_urls"),
    ),
    # Authentication API
    path(
        "api/v1/auth/",
        include("apps.accounts.urls"),
    ),

    # inventory management API
    path(
        "api/v1/inventory/",
        include("apps.inventory.urls"),
    ),
]


if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT,
    )