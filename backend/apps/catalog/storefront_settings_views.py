from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import StoreSettings
from .storefront_settings_serializers import StorefrontSettingsSerializer


class StorefrontSettingsView(generics.RetrieveAPIView):
    serializer_class = StorefrontSettingsSerializer
    permission_classes = [AllowAny]

    def get_object(self):
        settings, _ = StoreSettings.objects.get_or_create(pk=1)
        return settings
