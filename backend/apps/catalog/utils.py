from django.utils.text import slugify


def generate_unique_slug(instance, value, slug_field="slug"):
    base = slugify(value)[:180] or "item"
    slug = base
    counter = 2
    manager = instance.__class__._default_manager.all()
    if instance.pk:
        manager = manager.exclude(pk=instance.pk)

    while manager.filter(**{slug_field: slug}).exists():
        slug = f"{base}-{counter}"
        counter += 1

    return slug
