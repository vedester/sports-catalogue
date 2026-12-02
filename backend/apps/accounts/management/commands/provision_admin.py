import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Create the initial production administrator if one does not exist."

    def handle(self, *args, **options):
        username = os.environ.get("INITIAL_ADMIN_USERNAME", "").strip()
        email = os.environ.get("INITIAL_ADMIN_EMAIL", "").strip()
        password = os.environ.get("INITIAL_ADMIN_PASSWORD", "")

        if not all([username, email, password]):
            raise CommandError(
                "INITIAL_ADMIN_USERNAME, INITIAL_ADMIN_EMAIL and "
                "INITIAL_ADMIN_PASSWORD must all be configured."
            )

        User = get_user_model()

        if User.objects.filter(username=username).exists():
            self.stdout.write(
                self.style.WARNING(
                    f"Administrator '{username}' already exists. No changes made."
                )
            )
            return

        if User.objects.filter(email=email).exists():
            raise CommandError(
                "The supplied email address already belongs to another account."
            )

        User.objects.create_superuser(
            username=username,
            email=email,
            password=password,
        )

        self.stdout.write(
            self.style.SUCCESS(
                f"Production administrator '{username}' created successfully."
            )
        )
