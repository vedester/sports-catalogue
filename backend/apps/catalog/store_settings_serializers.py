from urllib.parse import urlsplit

from django.db import transaction
from rest_framework import serializers

from .models import StoreSettings


class StoreSettingsManagementSerializer(serializers.ModelSerializer):
    remove_logo = serializers.BooleanField(
        write_only=True,
        required=False,
        default=False,
    )

    class Meta:
        model = StoreSettings
        fields = (
            "id",
            "store_name",
            "tagline",
            "description",
            "logo",
            "remove_logo",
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
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
        )

    def update(self, instance, validated_data):
        remove_logo = validated_data.pop("remove_logo", False)

        old_logo = instance.logo
        old_logo_name = old_logo.name if old_logo else None
        old_logo_storage = old_logo.storage if old_logo else None

        # A new upload takes precedence over a removal request.
        if remove_logo and "logo" not in validated_data:
            validated_data["logo"] = None

        updated_instance = super().update(instance, validated_data)

        new_logo_name = (
            updated_instance.logo.name if updated_instance.logo else None
        )

        # Delete the old file only after the database transaction commits.
        if (
            old_logo_name
            and old_logo_storage
            and old_logo_name != new_logo_name
        ):
            transaction.on_commit(
                lambda storage=old_logo_storage, name=old_logo_name:
                    storage.delete(name),
                robust=True,
            )

        return updated_instance

    def validate_link_list(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Expected a list of links.")

        validated_links = []

        for index, item in enumerate(value):
            if not isinstance(item, dict):
                raise serializers.ValidationError(
                    f"Link {index + 1} must be an object."
                )

            label = item.get("label")
            href = item.get("href")
            is_visible = item.get("is_visible", True)
            sort_order = item.get("sort_order", index)

            if not isinstance(label, str) or not label.strip():
                raise serializers.ValidationError(
                    f"Link {index + 1} needs a label."
                )

            if len(label) > 60:
                raise serializers.ValidationError(
                    f"Link {index + 1} label must not exceed 60 characters."
                )

            if not isinstance(href, str) or not href.strip():
                raise serializers.ValidationError(
                    f"Link {index + 1} needs a destination."
                )

            parsed = urlsplit(href.strip())

            is_internal = (
                href.startswith("/")
                and not href.startswith("//")
                and parsed.scheme == ""
                and parsed.netloc == ""
            )
            is_external = (
                parsed.scheme == "https"
                and bool(parsed.netloc)
                and not parsed.username
                and not parsed.password
            )

            if not (is_internal or is_external):
                raise serializers.ValidationError(
                    f"Link {index + 1} must use a local path or HTTPS URL."
                )

            if not isinstance(is_visible, bool):
                raise serializers.ValidationError(
                    f"Link {index + 1} visibility must be true or false."
                )

            if isinstance(sort_order, bool) or not isinstance(sort_order, int):
                raise serializers.ValidationError(
                    f"Link {index + 1} sort_order must be an integer."
                )

            validated_links.append({
                "label": label.strip(),
                "href": href.strip(),
                "is_visible": is_visible,
                "sort_order": sort_order,
            })

        return sorted(validated_links, key=lambda link: link["sort_order"])

    def validate_header_navigation(self, value):
        return self.validate_link_list(value)

    def validate_footer_explore_links(self, value):
        return self.validate_link_list(value)

    def validate_footer_support_links(self, value):
        return self.validate_link_list(value)
