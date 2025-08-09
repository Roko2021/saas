from django.urls import path
from .views import (UserRegisterView,
                    TenantListView,
                    TenantDetailView,
                    TenantUserListView ,
                    TokenObtainPairView,
                    TokenRefreshView,
                    LogoutAndBlacklistRefreshTokenForUserView,
                    SubscriptionChangeView,
                    AuditLogListView,
                    ApartmentViewSet,
                    RentalContractViewSet,
                    ApartmentCreateViewSet,
                    MyApartmentListViewSet,
                    ApartmentAcceptedClientsView,
                    ApartmentOffersView,
                    )
from rest_framework.routers import DefaultRouter

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
router = DefaultRouter()
router.register(r'apartments', ApartmentViewSet, basename='apartments')
router.register(r'rentalcontracts', RentalContractViewSet, basename='rentalcontracts')
router.register(r'apartments-create', ApartmentCreateViewSet, basename='apartments-create')
router.register(r'my-apartments', MyApartmentListViewSet, basename='my-apartments')

urlpatterns = [
    path('register/', UserRegisterView.as_view(), name='user-register'),
    path('tenants/', TenantListView.as_view(), name='tenant-list'),
    path('tenants/<int:pk>/', TenantDetailView.as_view(), name='tenant-detail'),
    path('tenant-users/', TenantUserListView.as_view(), name='tenantuser-list'),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('logout/', LogoutAndBlacklistRefreshTokenForUserView.as_view(), name='auth_logout'),
    path('tenants/<int:tenant_id>/change-subscription/', SubscriptionChangeView.as_view(), name='change-subscription'),
    path('auditlogs/', AuditLogListView.as_view(), name='audit-log-list'),
    path('apartments/<int:apartment_id>/accepted-clients/', ApartmentAcceptedClientsView.as_view(), name='apartment-accepted-clients'),
    path('apartments/<int:apartment_id>/offers/',
     ApartmentOffersView.as_view(),
     name='apartment-offers'),
    path('logout/', LogoutAndBlacklistRefreshTokenForUserView.as_view(), name='auth_logout'),

] + router.urls

