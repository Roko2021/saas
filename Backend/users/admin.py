from django.contrib import admin
from .models import (
    User,
    Tenant,
    Role,
    TenantUser,
    SubscriptionPlan,
    Subscription,
    FeatureFlag,
    AuditLog,
    Invoice,
    PaymentHistory,
    Owner,
    Apartment,
    RentalContract,
    Offer,
    AcceptedOffer

)
from products.models import Product

# تسجيل الموديلات فقط
admin.site.register(User)
admin.site.register(Tenant)
admin.site.register(Role)
admin.site.register(TenantUser)
admin.site.register(SubscriptionPlan)
admin.site.register(Subscription)
admin.site.register(FeatureFlag)
admin.site.register(AuditLog)
admin.site.register(Invoice)
admin.site.register(PaymentHistory)
admin.site.register(Product)
admin.site.register(Owner)
admin.site.register(Apartment)
admin.site.register(RentalContract)
admin.site.register(Offer)
admin.site.register(AcceptedOffer)
