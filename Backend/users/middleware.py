# users/middleware.py
from django.utils.deprecation import MiddlewareMixin

class CurrentTenantMiddleware(MiddlewareMixin):
    """
    يعين tenant الحالي إلى request بناءً على أول tenant مرتبط بالمستخدم.
    """

    def process_request(self, request):
        user = getattr(request, 'user', None)
        if user and user.is_authenticated:
            # يمكنك تعديل كيف تختار tenant المناسب لو المستخدم مرتبط بعدة tenants
            tenant_user = user.tenantuser_set.first()
            if tenant_user:
                request.tenant = tenant_user.tenant
            else:
                request.tenant = None
        else:
            request.tenant = None
