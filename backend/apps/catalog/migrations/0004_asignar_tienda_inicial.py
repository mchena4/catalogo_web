from django.db import migrations


def asignar_tienda(apps, schema_editor):
    Tienda = apps.get_model("tenants", "Tienda")
    Categoria = apps.get_model("catalog", "Categoria")
    Talle = apps.get_model("catalog", "Talle")
    Color = apps.get_model("catalog", "Color")
    Ropa = apps.get_model("catalog", "Ropa")
    RopaImagen = apps.get_model("catalog", "RopaImagen")
    VarianteProducto = apps.get_model("catalog", "VarianteProducto")

    tienda, _ = Tienda.objects.get_or_create(
        slug="default",
        defaults={"nombre": "Mi Tienda", "activo": True},
    )
    Categoria.objects.filter(tienda__isnull=True).update(tienda_id=tienda.pk)
    Talle.objects.filter(tienda__isnull=True).update(tienda_id=tienda.pk)
    Color.objects.filter(tienda__isnull=True).update(tienda_id=tienda.pk)
    Ropa.objects.filter(tienda__isnull=True).update(tienda_id=tienda.pk)
    VarianteProducto.objects.filter(tienda__isnull=True).update(
        tienda_id=tienda.pk
    )
    RopaImagen.objects.filter(tienda__isnull=True).update(tienda_id=tienda.pk)


def revertir(apps, schema_editor):
    Categoria = apps.get_model("catalog", "Categoria")
    Talle = apps.get_model("catalog", "Talle")
    Color = apps.get_model("catalog", "Color")
    Ropa = apps.get_model("catalog", "Ropa")
    RopaImagen = apps.get_model("catalog", "RopaImagen")
    VarianteProducto = apps.get_model("catalog", "VarianteProducto")

    for model in (
        Categoria,
        Talle,
        Color,
        Ropa,
        VarianteProducto,
        RopaImagen,
    ):
        model.objects.update(tienda=None)


class Migration(migrations.Migration):
    dependencies = [
        ("catalog", "0003_remove_ropa_catalog_rop_disponi_e0d514_idx_and_more"),
        ("tenants", "0002_tienda_inicial"),
    ]

    operations = [
        migrations.RunPython(asignar_tienda, revertir),
    ]
