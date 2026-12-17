import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("store", "0003_asignar_tienda_inicial"),
    ]

    operations = [
        migrations.AlterField(
            model_name="configuraciontienda",
            name="tienda",
            field=models.OneToOneField(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="configuracion",
                to="tenants.tienda",
                verbose_name="tienda",
            ),
        ),
    ]
