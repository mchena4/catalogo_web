from django.db.models.signals import post_delete, pre_save
from django.dispatch import receiver

from .models import RopaImagen

# Eliminar archivo de imagen cuando se elimina la instancia de RopaImagen
@receiver(post_delete, sender=RopaImagen)
def eliminar_archivo_imagen(sender, instance, **kwargs):
    if instance.imagen:
        instance.imagen.delete(save=False)

# Eliminar archivo de imagen anterior cuando se reemplaza la imagen en una instancia de RopaImagen
@receiver(pre_save, sender=RopaImagen)
def eliminar_archivo_reemplazado(sender, instance, **kwargs):
    if not instance.pk:
        return
    try:
        anterior = RopaImagen.objects.get(pk=instance.pk)
    except RopaImagen.DoesNotExist:
        return
    if anterior.imagen and anterior.imagen != instance.imagen:
        anterior.imagen.delete(save=False)
