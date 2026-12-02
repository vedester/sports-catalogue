from django.db import transaction
from django.db.models.signals import post_delete, post_save, pre_save
from django.dispatch import receiver

from .models import Category


def delete_image_if_unreferenced(image_name, storage):
    """
    Delete a category image only if no category still references it.
    """
    if not image_name:
        return

    if not Category.objects.filter(image=image_name).exists():
        storage.delete(image_name)


@receiver(pre_save, sender=Category)
def remember_previous_category_image(sender, instance, **kwargs):
    """
    Capture the previous image before a category is updated.
    """
    instance._previous_image_name = None
    instance._previous_image_storage = None

    if not instance.pk:
        return

    previous_image_name = (
        sender.objects
        .filter(pk=instance.pk)
        .values_list("image", flat=True)
        .first()
    )

    if previous_image_name:
        instance._previous_image_name = previous_image_name
        instance._previous_image_storage = (
            sender._meta.get_field("image").storage
        )


@receiver(post_save, sender=Category)
def delete_replaced_category_image(sender, instance, **kwargs):
    """
    Schedule cleanup when an image is replaced or removed.
    """
    old_name = getattr(instance, "_previous_image_name", None)
    storage = getattr(instance, "_previous_image_storage", None)

    new_name = instance.image.name if instance.image else None

    if old_name and old_name != new_name:
        transaction.on_commit(
            lambda: delete_image_if_unreferenced(old_name, storage)
        )

    instance._previous_image_name = None
    instance._previous_image_storage = None


@receiver(post_delete, sender=Category)
def delete_category_image(sender, instance, **kwargs):
    """
    Schedule image cleanup after a category is deleted.
    """
    if not instance.image:
        return

    image_name = instance.image.name
    storage = instance.image.storage

    transaction.on_commit(
        lambda: delete_image_if_unreferenced(image_name, storage)
    )
