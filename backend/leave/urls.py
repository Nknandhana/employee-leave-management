
from django.urls import path

from .views import (
    LeaveTypeListView,
    MyLeaveBalanceView,
    LeaveRequestListCreateView,
    ApproveLeaveView,
    RejectLeaveView,
    CancelLeaveView,
    AdminLeaveRequestListView,
    AdminLeaveCountView,
    AdminEmployeeListView,
    AdminLeaveTypeListCreateView,
    AdminLeaveEntitlementListCreateView
)

urlpatterns = [

    path('leave-types/', LeaveTypeListView.as_view(), name='leave-types'),
    path( 'my-balance/', MyLeaveBalanceView.as_view(), name='my-balance' ),
    path( 'my-requests/', LeaveRequestListCreateView.as_view(), name='my-requests' ),
    path('admin/approve/<int:pk>/',ApproveLeaveView.as_view()),
    path('admin/reject/<int:pk>/',RejectLeaveView.as_view()),
    path('cancel/<int:pk>/',CancelLeaveView.as_view()),
    path('admin/requests/',AdminLeaveRequestListView.as_view()),
    path('admin/counts/',AdminLeaveCountView.as_view()),
    path('admin/employees/', AdminEmployeeListView.as_view()),
    path('admin/leave-types/',AdminLeaveTypeListCreateView.as_view()),
    path('admin/entitlements/',AdminLeaveEntitlementListCreateView.as_view()),

]
