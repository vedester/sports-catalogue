from rest_framework import generics
from rest_framework.parsers import (
    FormParser,
    JSONParser,
    MultiPartParser,
)

from apps.accounts.permissions import IsStaffUser

from .models import StoreSettings
from .store_settings_serializers import (
    StoreSettingsManagementSerializer,
)


class StoreSettingsManagementView(generics.RetrieveUpdateAPIView):
    serializer_class = StoreSettingsManagementSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_object(self):
        settings, _ = StoreSettings.objects.get_or_create(pk=1)
        return settings
