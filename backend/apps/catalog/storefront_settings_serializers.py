from rest_framework import serializers

from .models import StoreSettings


class StorefrontSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = StoreSettings
        fields = (
            "store_name",
            "tagline",
            "description",
            "logo",
            "email",
            "phone",
            "whatsapp_number",
            "address",
            "city",
            "country",
            "currency_code",
            "instagram_url",
            "facebook_url",
            "tiktok_url",
            "announcement_text",
            "announcement_is_active",
            "header_navigation",
            "header_cta_label",
            "header_cta_url",
            "header_cta_is_active",
            "footer_explore_links",
            "footer_support_links",
            "footer_tagline",
            "show_staff_login",
        )
