from django.db import migrations


def crear_tienda_inicial(apps, schema_editor):
    Tienda = apps.get_model("tenants", "Tienda")
    TiendaUsuario = apps.get_model("tenants", "TiendaUsuario")
    Usuario = apps.get_model("accounts", "Usuario")

    tienda, _ = Tienda.objects.get_or_create(
        slug="default",
        defaults={"nombre": "Mi Tienda", "activo": True},
    )
    for usuario in Usuario.objects.filter(is_staff=True):
        TiendaUsuario.objects.get_or_create(
            tienda=tienda,
            usuario=usuario,
            defaults={"rol": "owner", "activo": True},
        )


def revertir(apps, schema_editor):
    pass


class Migration(migrations.Migration):
    dependencies = [
        ("accounts", "0001_initial"),
        ("tenants", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(crear_tienda_inicial, revertir),
    ]
