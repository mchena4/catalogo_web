import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("catalog", "0004_asignar_tienda_inicial"),
    ]

    operations = [
        migrations.AlterField(
            model_name="categoria",
            name="tienda",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="categorias",
                to="tenants.tienda",
                verbose_name="tienda",
            ),
        ),
        migrations.AlterField(
            model_name="color",
            name="tienda",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="colores",
                to="tenants.tienda",
                verbose_name="tienda",
            ),
        ),
        migrations.AlterField(
            model_name="ropa",
            name="tienda",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="prendas",
                to="tenants.tienda",
                verbose_name="tienda",
            ),
        ),
        migrations.AlterField(
            model_name="ropaimagen",
            name="tienda",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="imagenes",
                to="tenants.tienda",
                verbose_name="tienda",
            ),
        ),
        migrations.AlterField(
            model_name="talle",
            name="tienda",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="talles",
                to="tenants.tienda",
                verbose_name="tienda",
            ),
        ),
        migrations.AlterField(
            model_name="varianteproducto",
            name="tienda",
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name="variantes",
                to="tenants.tienda",
                verbose_name="tienda",
            ),
        ),
    ]
