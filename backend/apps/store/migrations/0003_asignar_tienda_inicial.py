from django.db import migrations


def asignar_tienda(apps, schema_editor):
    Tienda = apps.get_model("tenants", "Tienda")
    ConfiguracionTienda = apps.get_model("store", "ConfiguracionTienda")

    tienda, _ = Tienda.objects.get_or_create(
        slug="default",
        defaults={"nombre": "Mi Tienda", "activo": True},
    )
    ConfiguracionTienda.objects.filter(tienda__isnull=True).update(
        tienda_id=tienda.pk
    )


def revertir(apps, schema_editor):
    ConfiguracionTienda = apps.get_model("store", "ConfiguracionTienda")
    ConfiguracionTienda.objects.update(tienda=None)


class Migration(migrations.Migration):
    dependencies = [
        ("store", "0002_configuraciontienda_tienda"),
        ("tenants", "0002_tienda_inicial"),
    ]

    operations = [
        migrations.RunPython(asignar_tienda, revertir),
    ]
