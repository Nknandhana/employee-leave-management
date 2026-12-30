from django.shortcuts import render
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from django.db import transaction
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAdminUser
from django.contrib.auth.models import User

from .models import LeaveRequest, LeaveEntitlement, LeaveType

from .serializers import (
    LeaveRequestSerializer,
    LeaveEntitlementSerializer,
    LeaveTypeSerializer
)
# Create your views here.

# Employee: View leave types
class LeaveTypeListView(generics.ListAPIView):

    queryset = LeaveType.objects.all()
    serializer_class = LeaveTypeSerializer
    permission_classes = [IsAuthenticated]


# Employee: View own leave balance
class MyLeaveBalanceView(generics.ListAPIView):
    serializer_class = LeaveEntitlementSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return LeaveEntitlement.objects.filter(employee=self.request.user).select_related('leave_type')


# Employee: Apply for leave
class LeaveRequestListCreateView( generics.ListCreateAPIView):
    serializer_class = LeaveRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return LeaveRequest.objects.filter(employee=self.request.user ).select_related('leave_type', 'employee')


# Admin: Approve leave request

class ApproveLeaveView(APIView):
    permission_classes = [IsAdminUser]
    @transaction.atomic
    def post(self, request, pk):

        leave_request = LeaveRequest.objects.select_for_update().filter(id=pk ).first()

        if not leave_request:
            return Response({"error": "Leave request not found."},status=status.HTTP_404_NOT_FOUND)

        if leave_request.status != 'Pending':
            return Response( {"error": "Only pending requests can be approved."}, status=status.HTTP_400_BAD_REQUEST)

        if leave_request.start_date < timezone.localdate():
            return Response({"error": "Cannot approve a leave that has already started."},status=status.HTTP_400_BAD_REQUEST )

        entitlement = LeaveEntitlement.objects.select_for_update().filter(employee=leave_request.employee,leave_type=leave_request.leave_type,
            year=leave_request.start_date.year ).first()

        if not entitlement:
            return Response( {"error": "Leave entitlement not found."}, status=status.HTTP_400_BAD_REQUEST)

        if leave_request.working_days > entitlement.available_days:
            return Response({"error": "Insufficient leave balance."},status=status.HTTP_400_BAD_REQUEST)

        entitlement.used_days += leave_request.working_days
        entitlement.save()
        leave_request.status = 'Approved'
        leave_request.reviewed_by = request.user
        leave_request.save()

        return Response({"message": "Leave approved successfully.","remaining_balance": entitlement.available_days })


# Admin: Reject leave request

class RejectLeaveView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        leave_request = LeaveRequest.objects.filter(id=pk).first()

        if not leave_request:
            return Response( {"error": "Leave request not found."}, status=status.HTTP_404_NOT_FOUND )

        if leave_request.status != 'Pending':
            return Response( {"error": "Only pending requests can be rejected."}, status=status.HTTP_400_BAD_REQUEST )

        leave_request.status = 'Rejected'
        leave_request.reviewed_by = request.user
        leave_request.save()

        return Response({ "message": "Leave rejected successfully."})

class CancelLeaveView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk):

        leave_request = LeaveRequest.objects.select_for_update().filter( id=pk, employee=request.user).first()

        if not leave_request:
            return Response( {"error": "Leave request not found."}, status=status.HTTP_404_NOT_FOUND )

        if leave_request.status not in ['Pending', 'Approved']:
            return Response({"error": "This request cannot be cancelled."},status=status.HTTP_400_BAD_REQUEST  )

        if leave_request.start_date <= timezone.localdate():
            return Response( {"error": "Cancellation is allowed only before the start date."}, status=status.HTTP_400_BAD_REQUEST)

        if leave_request.status == 'Approved':
            entitlement = LeaveEntitlement.objects.select_for_update().filter(
                employee=request.user,
                leave_type=leave_request.leave_type,
                year=leave_request.start_date.year
            ).first()

            if not entitlement:
                return Response({"error": "Leave entitlement not found."},status=status.HTTP_400_BAD_REQUEST )
            entitlement.used_days -= leave_request.working_days
            entitlement.save()
        leave_request.status = 'Cancelled'
        leave_request.save()

        return Response({ "message": "Leave cancelled successfully."})

# Admin: View and filter all requests
class AdminLeaveRequestListView(generics.ListAPIView):
    serializer_class = LeaveRequestSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = LeaveRequest.objects.all().select_related('employee', 'leave_type')
        employee = self.request.query_params.get('employee')
        leave_type = self.request.query_params.get('leave_type')
        request_status = self.request.query_params.get('status')

        if employee:
            queryset = queryset.filter(employee__username__icontains=employee)

        if leave_type:
            queryset = queryset.filter(leave_type_id=leave_type)

        if request_status:
            queryset = queryset.filter(status=request_status)
        return queryset.order_by('-created_at')


# Admin: Dashboard counts
class AdminLeaveCountView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        queryset = LeaveRequest.objects.all()

        return Response({
            "total": queryset.count(),
            "pending": queryset.filter(status='Pending').count(),
            "approved": queryset.filter(status='Approved').count(),
            "rejected": queryset.filter(status='Rejected').count()
        })


# Admin: View all employees
class AdminEmployeeListView(APIView):
    permission_classes = [IsAdminUser]
    def get(self, request):
        employees = User.objects.filter(is_staff=False,is_superuser=False).values( 'id','username', 'first_name', 'last_name'  )
        return Response(list(employees))

# Admin: Create and view leave types
class AdminLeaveTypeListCreateView(generics.ListCreateAPIView):
    queryset = LeaveType.objects.all()
    serializer_class = LeaveTypeSerializer
    permission_classes = [IsAdminUser]


# Admin: Create and view employee leave entitlement
class AdminLeaveEntitlementListCreateView(generics.ListCreateAPIView):
    serializer_class = LeaveEntitlementSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
       return LeaveEntitlement.objects.all().select_related(  'employee',  'leave_type' )
