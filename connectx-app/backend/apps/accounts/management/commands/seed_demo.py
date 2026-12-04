"""Seed a local development/demo account in the database (dev-only by default)."""
import os
from django.conf import settings
from django.core.management.base import BaseCommand
from apps.accounts.models import User


class Command(BaseCommand):
    help = "Create or update the local ConnectX dev/demo account in the database."

    def add_arguments(self, parser):
        parser.add_argument(
            "--force",
            action="store_true",
            help="Allow seeding even when DEBUG=False.",
        )

    def handle(self, *args, **options):
        if not settings.DEBUG and not options["force"]:
            self.stdout.write(self.style.WARNING("Skipping seed_demo because DEBUG=False (pass --force to override)."))
            return

        username = os.getenv("DEMO_USERNAME", "sahuaryan254@123")
        email = os.getenv("DEMO_EMAIL", "sahuaryan254@connectx.local")
        password = os.getenv("DEMO_PASSWORD", "12345678")

        user, created = User.objects.get_or_create(
            username=username,
            defaults={
                "email": email,
                "role": User.Role.USER,
                "is_staff": False,
                "is_superuser": False,
                "is_active": True,
            },
        )
        user.email = email
        user.role = User.Role.USER
        user.is_staff = False
        user.is_superuser = False
        user.is_active = True
        user.set_password(password)
        user.save()

        if hasattr(user, "profile"):
            user.profile.display_name = "Aryan Sahu"
            user.profile.bio = "ConnectX Demo User Account"
            user.profile.save(update_fields=["display_name", "bio"])

        action = "Created" if created else "Updated"
        self.stdout.write(self.style.SUCCESS(f"{action} demo user '{username}' (email: {email})."))
