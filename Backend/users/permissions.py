# users/permissions.py
from rest_framework import permissions

class IsTenantUser(permissions.BasePermission):
    """
    يسمح فقط للمستخدمين المرتبطين بالمستأجر المحدد.
    """

    def has_permission(self, request, view):
        # نحصل على tenant_id إما من URL kwargs أو من body (حسب الاستخدام)
        tenant_id = view.kwargs.get('tenant_id') or request.data.get('tenant_id') or request.query_params.get('tenant_id')
        if not tenant_id:
            return False
        # تحقق وجود علاقة tenant-user
        return request.user.is_authenticated and request.user.tenantuser_set.filter(tenant_id=tenant_id).exists()


class CanChangeSubscription(permissions.BasePermission):
    """
    يسمح فقط للمستخدمين الذين لديهم صلاحية can_change_subscription.
    """

    def has_permission(self, request, view):
        tenant_id = view.kwargs.get('tenant_id') or request.data.get('tenant_id')
        if not tenant_id:
            return False
        
        # التحقق من ارتباط المستخدم بـ tenant أولًا
        tenant_user_qs = request.user.tenantuser_set.filter(tenant_id=tenant_id)
        if not tenant_user_qs.exists():
            return False
        
        tenant_user = tenant_user_qs.first()
        role = tenant_user.role
        if not role:
            return False
        
        # تحقق من وجود الصلاحية محددة في الـ JSONField
        permissions = role.permissions or {}
        return permissions.get('can_change_subscription', False)



class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    يسمح فقط للمالك بالتعديل أو الحذف، والآخرون يمكنهم القراءة فقط
    """

    def has_object_permission(self, request, view, obj):
        # السماح بجميع طرق القراءة
        if request.method in permissions.SAFE_METHODS:
            return True

        # السماح فقط للمالك (owner) بالتعديل/حذف الشقة
        return obj.owner == request.user
