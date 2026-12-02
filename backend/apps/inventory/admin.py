from django.contrib import admin

from .models import Stock


@admin.register(Stock)
class StockAdmin(admin.ModelAdmin):
    list_display = (
        "get_item",
        "quantity",
        "updated_at",
    )

    search_fields = (
        "product__name",
        "product__sku",
        "variant__sku",
        "variant__product__name",
    )

    list_filter = ("updated_at",)

    @admin.display(description="Product / Variant")
    def get_item(self, obj):
        return obj.variant or obj.product