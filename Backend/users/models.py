from django.db import models
from django.contrib.auth.models import (
    AbstractBaseUser, PermissionsMixin, BaseUserManager
)
from django.utils import timezone
from django.conf import settings
from django_tenants.models import DomainMixin
from django_tenants.models import TenantMixin

# ------------------ User Manager ------------------
class UserManager(BaseUserManager):
    def create_user(self, email, username, password=None, **extra_fields):
        if not email:
            raise ValueError('Email must be provided')
        email = self.normalize_email(email)
        user = self.model(email=email, username=username, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, username, password, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True')

        return self.create_user(email, username, password, **extra_fields)

# ------------------ User Model ------------------
class User(AbstractBaseUser, PermissionsMixin):
    email = models.EmailField(unique=True)
    username = models.CharField(max_length=150, unique=True)
    first_name = models.CharField(max_length=30, blank=True)
    last_name = models.CharField(max_length=30, blank=True)
    
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)  # لأعضاء الإدارة
    date_joined = models.DateTimeField(default=timezone.now)
    
    objects = UserManager()

    USERNAME_FIELD = 'email'   # لتسجيل الدخول عبر الايميل
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return self.email

# ------------------ Tenant Model ------------------
class Tenant(TenantMixin,models.Model):
    name = models.CharField(max_length=100)
    domain_url = models.CharField(max_length=255, unique=True)  # لتمييز المستأجر
    created_on = models.DateTimeField(auto_now_add=True)
    updated_on = models.DateTimeField(auto_now=True)
    
    subscription_plan = models.ForeignKey('SubscriptionPlan', on_delete=models.SET_NULL, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    
    # إعدادات إضافية
    contact_email = models.EmailField(null=True, blank=True)
    timezone = models.CharField(max_length=50, default='UTC')
    currency = models.CharField(max_length=10, default='USD')
    logo_url = models.URLField(blank=True, null=True)
    auto_create_schema = True 
    
    def __str__(self):
        return self.name

# ------------------ Role Model ------------------

class Role(models.Model):
    name = models.CharField(max_length=30, unique=True)
    permissions = models.JSONField(default=dict, blank=True)  # مثلا: {"can_change_subscription": true,...}

    def __str__(self):
        return self.name


# ------------------ TenantUser (ربط مستخدم-مستأجر-دور) ------------------
class TenantUser(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='tenant_users')
    role = models.ForeignKey(Role, on_delete=models.SET_NULL, null=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'tenant')

    def __str__(self):
        return f"{self.user.email} in {self.tenant.name} as {self.role.name if self.role else 'No Role'}"

# ------------------ SubscriptionPlan Model ------------------
class SubscriptionPlan(models.Model):
    name = models.CharField(max_length=50)
    max_users = models.IntegerField()
    price = models.DecimalField(max_digits=8, decimal_places=2)
    features = models.JSONField(default=dict, blank=True)  # مع وصف واضح للميزات كمفتاح-قيمة

    created_on = models.DateTimeField(auto_now_add=True)
    updated_on = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

# ------------------ Subscription Model ------------------



class Subscription(models.Model):
    apartment = models.ForeignKey('Apartment', on_delete=models.CASCADE, related_name='subscriptions')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    price_offer = models.DecimalField(max_digits=10, decimal_places=2)
    phone = models.CharField(max_length=20, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('apartment', 'user')

        
# ------------------ FeatureFlag Model ------------------
class FeatureFlag(models.Model):
    code = models.CharField(max_length=32, unique=True)
    name = models.CharField(max_length=100)
    plans = models.ManyToManyField(SubscriptionPlan, blank=True)
    tenants = models.ManyToManyField(Tenant, blank=True)

    def __str__(self):
        return self.name

# ------------------ AuditLog Model ------------------

class AuditLog(models.Model):
    ACTION_CHOICES = [
        ('create', 'Create'),
        ('update', 'Update'),
        ('delete', 'Delete'),
        ('login', 'Login'),
        ('logout', 'Logout'),
        # أضف حسب الحاجة
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    tenant = models.ForeignKey('Tenant', on_delete=models.CASCADE)
    action = models.CharField(max_length=10, choices=ACTION_CHOICES)
    model_name = models.CharField(max_length=50)
    object_id = models.CharField(max_length=100, blank=True, null=True)  # ID الخاص بالكيان المتأثر
    timestamp = models.DateTimeField(auto_now_add=True)
    detail = models.TextField(blank=True, null=True)  # وصف إضافي للعملية

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.user} {self.action} {self.model_name} {self.object_id} at {self.timestamp}"

# ------------------ Invoice Model (مبسط للفواتير) ------------------
class Invoice(models.Model):
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='invoices')
    subscription = models.ForeignKey(Subscription, on_delete=models.SET_NULL, null=True, blank=True)
    invoice_date = models.DateTimeField(default=timezone.now)
    amount = models.DecimalField(max_digits=8, decimal_places=2)
    paid = models.BooleanField(default=False)
    paid_date = models.DateTimeField(null=True, blank=True)
    details = models.JSONField(blank=True, default=dict)

    def __str__(self):
        return f"Invoice {self.id} for {self.tenant.name}"

# ------------------ PaymentHistory Model ------------------
class PaymentHistory(models.Model):
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='payments')
    invoice = models.ForeignKey(Invoice, on_delete=models.SET_NULL, null=True, blank=True)
    paid_date = models.DateTimeField(default=timezone.now)
    amount = models.DecimalField(max_digits=8, decimal_places=2)
    payment_method = models.CharField(max_length=50, default='simulated')
    status = models.CharField(max_length=20, default='completed')  # completed, failed, pending

    def __str__(self):
        return f"Payment {self.id} - {self.status} - {self.amount}"


class Owner(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    phone = models.CharField(max_length=20, blank=True)

    def __str__(self):
        # جرب أولاً get_full_name، وإن لم يكن متوفر استخدم get_username()
        if hasattr(self.user, 'get_full_name') and callable(getattr(self.user, 'get_full_name')):
            full_name = self.user.get_full_name()
            if full_name:
                return full_name
        # fallback إلى get_username
        if hasattr(self.user, 'get_username') and callable(getattr(self.user, 'get_username')):
            return self.user.get_username()
        # fallback إلى تمثيل النصي الافتراضي
        return str(self.user)



class Apartment(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='apartments')
    title = models.CharField(max_length=255)
    address = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    operation_type = models.CharField(max_length=10, choices=[('sale', 'بيع'), ('rent', 'إيجار')], default='rent')
    is_available = models.BooleanField(default=True)
    # created_at = models.DateTimeField(auto_now_add=True)
 
    # class Meta:
    #     ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.title} - {'Available' if self.is_available else 'Unavailable'}"

class RentalContract(models.Model):
    apartment = models.ForeignKey(Apartment, on_delete=models.CASCADE, related_name='rental_contracts')
    tenant = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='rental_contracts')
    start_date = models.DateField()
    end_date = models.DateField()
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.apartment.title} rented by {self.tenant.first_name} from {self.start_date} to {self.end_date}"



class Domain(DomainMixin):
    pass



class Offer(models.Model):
    SUBSCRIPTION_CHOICES = [
        ('quarterly', 'ربع سنوي'),
        ('semi_annually', 'نصف سنوي'),
        ('annually', 'سنوي'),
    ]

    subscription_plan = models.CharField(max_length=20, choices=SUBSCRIPTION_CHOICES)
    apartment = models.ForeignKey('Apartment', on_delete=models.CASCADE, related_name='offers')
    price = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.apartment.title} - {self.get_subscription_plan_display()} - {self.price}"

    
class AcceptedOffer(models.Model):
    offer = models.ForeignKey(Offer, on_delete=models.CASCADE, related_name='accepted_offers')
    client = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='accepted_offers')
    client_phone = models.CharField(max_length=20, verbose_name="هاتف العميل")
    accepted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-accepted_at']
        verbose_name = "عرض مقبول"
        verbose_name_plural = "عروض مقبولة"

    def __str__(self):
        return f"{self.client.username} - {self.offer.apartment.title}"
    
    