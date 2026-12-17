from rest_framework.exceptions import NotFound


class TenantScopedMixin:
    """Filtra y asigna automáticamente la tienda resuelta por el middleware."""

    # Obtener tienda de la request
    def get_tienda(self):
        tienda = getattr(self.request, "tienda", None)
        if tienda is None:
            raise NotFound("Tienda no encontrada.")
        return tienda

    # Agregar filtro de tienda a un queryset
    def get_queryset(self):
        return super().get_queryset().filter(tienda=self.get_tienda())

    # Agregar tienda al contexto general de los serializers
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["tienda"] = self.get_tienda()
        return context

    # Agregar tienda en los datos de un registro al hacer un POST
    def perform_create(self, serializer):
        serializer.save(tienda=self.get_tienda())
