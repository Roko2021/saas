from rest_framework import serializers
from .models import Product

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ['id', 'tenant', 'name', 'description', 'price', 'available', 'created_on', 'updated_on']
        read_only_fields = ['created_on', 'updated_on']
