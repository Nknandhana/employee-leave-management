from django.contrib import admin

from .models import (
    LeaveType,
    LeaveEntitlement,
    LeaveRequest
)


admin.site.register(LeaveType)
admin.site.register(LeaveEntitlement)
admin.site.register(LeaveRequest)