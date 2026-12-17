from django.utils.text import slugify


def generate_unique_slug(instance, value, slug_field="slug"):
    # Limpiar nombre
    base = slugify(value)[:180] or "item"
    slug = base
    counter = 2
    # Acceder al modelo de la instancia recibida
    manager = instance.__class__._default_manager.all()
    # Filtrado por tienda (Solo compara slugs de la misma tienda)
    tienda_id = getattr(instance, "tienda_id", None)
    if tienda_id is not None:
        manager = manager.filter(tienda_id=tienda_id)
    # Excluir la instancia misma de la busqueda de slug similar
    if instance.pk:
        manager = manager.exclude(pk=instance.pk)

    # Agregar numero hasta que encontrar slug libre
    while manager.filter(**{slug_field: slug}).exists():
        slug = f"{base}-{counter}"
        counter += 1

    return slug
