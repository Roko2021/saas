from rest_framework import viewsets
from .models import Product
from .serializers import ProductSerializer
from users.models import AuditLog

class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer

    def get_queryset(self):
        tenant = getattr(self.request, 'tenant', None)
        if tenant:
            return Product.objects.filter(tenant=tenant)
        return Product.objects.none()

    def perform_create(self, serializer):
        product = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            tenant=product.tenant,
            action='create',
            model_name='Product',
            object_id=str(product.id),
            detail=f'Created product {product.name}'
        )

    def perform_update(self, serializer):
        product = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            tenant=product.tenant,
            action='update',
            model_name='Product',
            object_id=str(product.id),
            detail=f'Updated product {product.name}'
        )

    def perform_destroy(self, instance):
        AuditLog.objects.create(
            user=self.request.user,
            tenant=instance.tenant,
            action='delete',
            model_name='Product',
            object_id=str(instance.id),
            detail=f'Deleted product {instance.name}'
        )
        instance.delete()
