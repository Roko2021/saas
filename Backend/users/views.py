from django.shortcuts import render
from rest_framework import generics, permissions, status,viewsets, filters
from .models import User, Tenant, TenantUser, SubscriptionPlan, Subscription,Apartment,RentalContract,Offer, AcceptedOffer
from .serializers import (
    UserSerializer,
    TenantSerializer, 
    TenantUserSerializer,
    ApartmentSerializer, 
    RentalContractSerializer,
    AcceptedOfferSerializer,
    OfferSerializer,
    ApartmentCreateSerializer)
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenBlacklistView,
)
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.response import Response
from rest_framework.views import APIView
from django.utils import timezone
from .permissions import CanChangeSubscription, IsOwnerOrReadOnly
from users.serializers import AuditLogSerializer
from users.models import AuditLog
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.decorators import action
from django.shortcuts import get_object_or_404
from rest_framework.permissions import IsAuthenticated
from django.dispatch import receiver
from django.db.models.signals import post_save
# Create your views here.

# تسجيل مستخدم جديد
class UserRegisterView(generics.CreateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]


class LogoutAndBlacklistRefreshTokenForUserView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(status=205)  # Reset Content
        except Exception as e:
            return Response(status=400)

# قائمة المستأجرين (تحتاج Authentication)
class TenantListView(generics.ListCreateAPIView):
    queryset = Tenant.objects.all()
    serializer_class = TenantSerializer
    permission_classes = [permissions.IsAuthenticated]

# تفاصيل مستأجر معين
class TenantDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Tenant.objects.all()
    serializer_class = TenantSerializer
    permission_classes = [permissions.IsAuthenticated]

# روابط المستخدم والمستأجر والدور
class TenantUserListView(generics.ListCreateAPIView):
    queryset = TenantUser.objects.all()
    serializer_class = TenantUserSerializer
    permission_classes = [permissions.IsAuthenticated]



class SubscriptionChangeView(APIView):
    permission_classes = [CanChangeSubscription]

    def post(self, request, tenant_id):
        new_plan_id = request.data.get('plan_id')
        if not new_plan_id:
            return Response({"detail": "plan_id is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            tenant = Tenant.objects.get(id=tenant_id)
            new_plan = SubscriptionPlan.objects.get(id=new_plan_id)
        except Tenant.DoesNotExist:
            return Response({"detail": "Tenant not found"}, status=status.HTTP_404_NOT_FOUND)
        except SubscriptionPlan.DoesNotExist:
            return Response({"detail": "SubscriptionPlan not found"}, status=status.HTTP_404_NOT_FOUND)

        # تحقق صلاحية المستخدم داخل permission (تم قبل الوصول لـ API)

        # الغاء الاشتراك الحالي (وضع end_date وحالة)
        Subscription.objects.filter(tenant=tenant, status='active').update(end_date=timezone.now(), status='cancelled')

        # إنشاء اشتراك جديد
        Subscription.objects.create(
            tenant=tenant,
            plan=new_plan,
            start_date=timezone.now(),
            status='active',
        )

        return Response({"detail": f"Subscription changed to {new_plan.name}"}, status=status.HTTP_200_OK)



class AuditLogListView(generics.ListAPIView):
    serializer_class = AuditLogSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        tenant = getattr(self.request, 'tenant', None)
        if tenant:
            return AuditLog.objects.filter(tenant=tenant)
        return AuditLog.objects.none()



class ApartmentViewSet(viewsets.ModelViewSet):
    queryset = Apartment.objects.select_related('owner').prefetch_related('offers', 'offers__accepted_offers').all()
    serializer_class = ApartmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    filter_backends = [filters.SearchFilter, filters.OrderingFilter, DjangoFilterBackend]
    filterset_fields = ['operation_type', 'is_available']
    search_fields = ['title', 'address']
    ordering_fields = ['price', 'date_joined']

    def get_serializer_class(self):
        if self.action == 'create':
            return ApartmentCreateSerializer
        return super().get_serializer_class()

    @action(detail=True, methods=['post'], url_path='accept-offer', url_name='accept_offer')
    def accept_offer(self, request, pk=None):
        apartment = self.get_object()
        apartment = self.get_object()
        
        if request.method == 'GET':
            # عرض العروض للجميع
            offers = apartment.offers.all()
            serializer = OfferSerializer(offers, many=True)
            return Response(serializer.data)
        
        elif request.method == 'POST':
            # قبول العرض (للمالك أو العميل)
            if apartment.owner == request.user:
                # منطق خاص بصاحب الشقة
                return self._handle_owner_request(request, apartment)
            else:
                # منطق خاص بالعميل
                return self._handle_client_request(request, apartment)

    def _handle_owner_request(self, request, apartment):
        # يمكن إضافة منطق خاص بصاحب الشقة هنا
        offers = apartment.offers.all()
        serializer = OfferSerializer(offers, many=True)
        return Response(serializer.data)

    def _handle_client_request(self, request, apartment):
        serializer = AcceptedOfferSerializer(data=request.data)
        if serializer.is_valid():
            offer_id = request.data.get('offer_id')
            try:
                offer = Offer.objects.get(id=offer_id, apartment=apartment)
            except Offer.DoesNotExist:
                return Response(
                    {"detail": "العرض غير موجود أو لا ينتمي لهذه الشقة"},
                    status=status.HTTP_400_BAD_REQUEST
                )
                
            serializer.save(
                offer=offer,
                client=request.user,
                client_phone=request.data.get('client_phone')
            )
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def get_queryset(self):
        return Apartment.objects.all()
    


class RentalContractViewSet(viewsets.ModelViewSet):
    queryset = RentalContract.objects.all()
    serializer_class = RentalContractSerializer
    permission_classes = [permissions.IsAuthenticated]
    # هنا يمكنك إضافة الفلاتر حسب احتياجك



class ApartmentCreateViewSet(viewsets.ModelViewSet):
    queryset = Apartment.objects.all()
    serializer_class = ApartmentCreateSerializer
    permission_classes = [permissions.IsAuthenticated]

    
    @receiver(post_save, sender=Apartment)
    def create_default_offers_for_new_apartment(sender, instance, created, **kwargs):
        if created:
            default_offers = [
                {'subscription_plan': 'quarterly', 'price': 100.00},
                {'subscription_plan': 'semi_annually', 'price': 180.00},
                {'subscription_plan': 'annually', 'price': 350.00},
            ]
            for offer_data in default_offers:
                Offer.objects.create(
                    apartment=instance,
                    subscription_plan=offer_data['subscription_plan'],
                    price=offer_data['price']
                )





    

class MyApartmentListViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ApartmentSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter, DjangoFilterBackend]
    search_fields = ['title', 'address']
    ordering_fields = ['price', 'id']
    ordering = ['-id']

    def get_queryset(self):
        return Apartment.objects.filter(owner=self.request.user).order_by('-id')

class ApartmentAcceptedClientsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, apartment_id):
        try:
            apartment = Apartment.objects.get(id=apartment_id)
        except Apartment.DoesNotExist:
            return Response({"detail": "الشقة غير موجودة."}, status=status.HTTP_404_NOT_FOUND)

        # حذف شرط التحقق من المالك، ليصبح متاحاً للجميع
        # if apartment.owner != request.user:
        #     return Response({"detail": "غير مصرح لك برؤية بيانات العملاء المقبولين."}, status=status.HTTP_403_FORBIDDEN)

        accepted_clients_data = []
        for offer in apartment.offers.all():
            for accepted_offer in offer.accepted_offers.all():
                accepted_clients_data.append({
                    "client_id": accepted_offer.client.id if accepted_offer.client else None,
                    "client_name": (
                        accepted_offer.client.get_full_name() if accepted_offer.client and hasattr(accepted_offer.client, 'get_full_name') else
                        (accepted_offer.client.username if accepted_offer.client else None)
                    ),
                    "client_phone": accepted_offer.client_phone,
                    "offer_id": offer.id,
                    "subscription_plan": offer.subscription_plan,
                    "accepted_at": accepted_offer.accepted_at,
                })

        return Response(accepted_clients_data, status=status.HTTP_200_OK)

class ApartmentOffersView(APIView):
    permission_classes = [IsAuthenticated]  # يبقى تحتاج تسجيل دخول

    def get(self, request, apartment_id):
        apartment = Apartment.objects.get(id=apartment_id)
        print(f"قاعدة البيانات - المالك: {apartment.owner.id}")
        print(f"المستخدم الحالي: {request.user.id}")
        try:
            apartment = Apartment.objects.get(id=apartment_id)
            offers = apartment.offers.all()
            serializer = OfferSerializer(offers, many=True)
            print(f"User: {request.user.id}, Owner: {apartment.owner.id}")
            print(f"Is owner?: {request.user == apartment.owner}")
            return Response(serializer.data)  # يعرض البيانات للجميع المسجلين
        except Apartment.DoesNotExist:
            print(f"User: {request.user.id}, Owner: {apartment.owner.id}")
            print(f"Is owner?: {request.user == apartment.owner}")
            return Response({"detail": "الشقة غير موجودة"}, status=404)


class LogoutAndBlacklistRefreshTokenForUserView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(status=status.HTTP_205_RESET_CONTENT)
        except Exception as e:
            return Response(status=status.HTTP_400_BAD_REQUEST)

