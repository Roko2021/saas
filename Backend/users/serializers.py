from rest_framework import serializers
from .models import User, Tenant, TenantUser, Role, SubscriptionPlan, Subscription, FeatureFlag, AuditLog, Invoice, PaymentHistory,RentalContract,Apartment,Offer, AcceptedOffer
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

# ---------------- User Serializer ----------------

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})

    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'first_name', 'last_name', 'password']
        extra_kwargs = {
            'password': {'write_only': True},
            'email': {'required': True},
            'username': {'required': True},
        }

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

# ------------ Role Serializer ----------------
class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = ['id', 'name']

# ------------ Tenant Serializer ---------------
class TenantSerializer(serializers.ModelSerializer):
    subscription_plan = serializers.PrimaryKeyRelatedField(queryset=SubscriptionPlan.objects.all(), required=False, allow_null=True)

    class Meta:
        model = Tenant
        fields = [
            'id', 'name', 'domain_url', 'created_on', 'updated_on',
            'subscription_plan', 'is_active', 'contact_email',
            'timezone', 'currency', 'logo_url',
        ]
        read_only_fields = ['created_on', 'updated_on']

# ----------- TenantUser Serializer ------------
class TenantUserSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)  # يمكنك تغييرها إلى PrimaryKeyRelatedField إذا تريد ارسال ID فقط
    user_id = serializers.PrimaryKeyRelatedField(queryset=User.objects.all(), source='user', write_only=True)
    tenant = TenantSerializer(read_only=True)
    tenant_id = serializers.PrimaryKeyRelatedField(queryset=Tenant.objects.all(), source='tenant', write_only=True)
    role = RoleSerializer(read_only=True)
    role_id = serializers.PrimaryKeyRelatedField(queryset=Role.objects.all(), source='role', write_only=True)

    class Meta:
        model = TenantUser
        fields = ['id', 'user', 'user_id', 'tenant', 'tenant_id', 'role', 'role_id', 'joined_at']
        read_only_fields = ['joined_at']

# ----------- SubscriptionPlan Serializer ----------
class SubscriptionPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionPlan
        fields = ['id', 'name', 'max_users', 'price', 'features', 'created_on', 'updated_on']
        read_only_fields = ['created_on', 'updated_on']

# ----------- Subscription Serializer ----------------

class SubscriptionSerializer(serializers.ModelSerializer):
    user_name = serializers.ReadOnlyField(source='user.username')
    user_id = serializers.ReadOnlyField(source='user.id')

    class Meta:
        model = Subscription
        fields = ['id', 'apartment', 'user', 'user_id', 'user_name', 'price_offer', 'phone', 'created_at']

        
# ------------ FeatureFlag Serializer --------------
class FeatureFlagSerializer(serializers.ModelSerializer):
    plans = SubscriptionPlanSerializer(many=True, read_only=True)
    plans_ids = serializers.PrimaryKeyRelatedField(many=True, queryset=SubscriptionPlan.objects.all(), source='plans', write_only=True)
    tenants = TenantSerializer(many=True, read_only=True)
    tenants_ids = serializers.PrimaryKeyRelatedField(many=True, queryset=Tenant.objects.all(), source='tenants', write_only=True)

    class Meta:
        model = FeatureFlag
        fields = ['id', 'code', 'name', 'plans', 'plans_ids', 'tenants', 'tenants_ids']

# ------------ AuditLog Serializer ----------------

class AuditLogSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = AuditLog
        fields = ['id', 'user_email', 'action', 'model_name', 'object_id', 'timestamp', 'detail']


# ----------- Invoice Serializer --------------------
class InvoiceSerializer(serializers.ModelSerializer):
    tenant = TenantSerializer(read_only=True)
    tenant_id = serializers.PrimaryKeyRelatedField(queryset=Tenant.objects.all(), source='tenant', write_only=True)
    subscription = SubscriptionSerializer(read_only=True)
    subscription_id = serializers.PrimaryKeyRelatedField(queryset=Subscription.objects.all(), source='subscription', write_only=True, allow_null=True)

    class Meta:
        model = Invoice
        fields = ['id', 'tenant', 'tenant_id', 'subscription', 'subscription_id', 'invoice_date', 'amount', 'paid', 'paid_date', 'details']

# ----------- PaymentHistory Serializer ------------
class PaymentHistorySerializer(serializers.ModelSerializer):
    tenant = TenantSerializer(read_only=True)
    tenant_id = serializers.PrimaryKeyRelatedField(queryset=Tenant.objects.all(), source='tenant', write_only=True)
    invoice = InvoiceSerializer(read_only=True)
    invoice_id = serializers.PrimaryKeyRelatedField(queryset=Invoice.objects.all(), source='invoice', write_only=True, allow_null=True)

    class Meta:
        model = PaymentHistory
        fields = ['id', 'tenant', 'tenant_id', 'invoice', 'invoice_id', 'paid_date', 'amount', 'payment_method', 'status']



class AcceptedOfferSerializer(serializers.ModelSerializer):
    # استخدم PrimaryKeyRelatedField بدلاً من OfferSerializer الكامل
    offer = serializers.PrimaryKeyRelatedField(read_only=True)
    
    class Meta:
        model = AcceptedOffer
        fields = ['id', 'offer', 'client', 'client_phone', 'accepted_at']

    def get_client_name(self, obj):
        return obj.client.get_full_name() or obj.client.username


class OfferSerializer(serializers.ModelSerializer):
    subscription_plan_display = serializers.CharField(source='get_subscription_plan_display', read_only=True)
    accepted_offers = AcceptedOfferSerializer(many=True, read_only=True)

    class Meta:
        model = Offer
        fields = ['id', 'subscription_plan', 'subscription_plan_display', 'price', 'created_at', 'accepted_offers']


# class ApartmentSerializer(serializers.ModelSerializer):
#     owner = UserSerializer(read_only=True)  # عرض بيانات المالك كاملة كحقل متداخل
#     offers = OfferSerializer(many=True, read_only=True)  # لو تريد عرض عروض الشقة مرتبط بها

#     class Meta:
#         model = Apartment
#         fields = [
#             'id', 'title', 'address', 'price',
#             'operation_type', 'is_available',
#             'owner',  # فقط هذا الحقل للمالك
#             'offers',
#         ]

#     def to_representation(self, instance):
#         print(f"Apartment ID: {instance.id} - Owner: {instance.owner}")
#         ret = super().to_representation(instance)
#         print(ret)
#         return ret




class RentalContractSerializer(serializers.ModelSerializer):
    class Meta:
        model = RentalContract
        fields = ['id', 'apartment', 'tenant', 'start_date', 'end_date', 'is_active']



class ApartmentSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)  # سيقوم هذا بإدراج بيانات البائع كاملة هنا
    
    offers = OfferSerializer(many=True, read_only=True)  # إذا تريد بيانات العروض المرتبطة بالشقة

    class Meta:
        model = Apartment
        fields = '__all__'






class ApartmentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Apartment
        fields = ['id', 'title', 'address', 'price', 'operation_type', 'is_available']
        read_only_fields = ['id']