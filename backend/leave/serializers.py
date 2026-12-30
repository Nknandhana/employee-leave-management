
from rest_framework import serializers
from django.utils import timezone
from .models import ( LeaveType, LeaveEntitlement, LeaveRequest)


class LeaveTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeaveType
        fields = '__all__'


class LeaveEntitlementSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField( source='employee.username', read_only=True)
    leave_type_name = serializers.CharField(source='leave_type.name',read_only=True)
    available_days = serializers.IntegerField(read_only=True)
    class Meta:
        model = LeaveEntitlement
        fields = ['id','employee','employee_name','leave_type','leave_type_name','year','total_days','used_days','available_days']

class LeaveRequestSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField( source='employee.username', read_only=True)
    leave_type_name = serializers.CharField(source='leave_type.name',read_only=True )
    working_days = serializers.IntegerField(read_only=True)

    class Meta:
        model = LeaveRequest
        fields = ['id','employee', 'employee_name', 'leave_type', 'leave_type_name' ,'start_date', 'end_date', 'reason', 'working_days', 'status', 'created_at']
        read_only_fields = ['employee','status','working_days','created_at']

    def validate(self, data):
        start_date = data.get('start_date')
        end_date = data.get('end_date')
        leave_type = data.get('leave_type')
        today = timezone.localdate()

        # Check past date
        if start_date < today:
            raise serializers.ValidationError("Start date cannot be in the past.")
        # Check end date
        if end_date < start_date:
            raise serializers.ValidationError("End date cannot be before start date.")

        # Check same calendar year
        if start_date.year != end_date.year:
            raise serializers.ValidationError("Both dates must be in the same year.")

        # Calculate working days
        working_days = 0
        current_date = start_date
        from datetime import timedelta
        while current_date <= end_date:
            if current_date.weekday() < 5:
                working_days += 1
            current_date += timedelta(days=1)

        # Reject zero working days
        if working_days == 0:
            raise serializers.ValidationError( "Leave request must contain working days.")

        employee = self.context['request'].user

        # Check overlapping requests
        overlapping = LeaveRequest.objects.filter(employee=employee,status__in=['Pending', 'Approved'],start_date__lte=end_date,end_date__gte=start_date)

        if overlapping.exists():
            raise serializers.ValidationError("Your leave dates overlap with another leave request.")

        # Check leave entitlement
        entitlement = LeaveEntitlement.objects.filter(employee=employee,leave_type=leave_type,year=start_date.year).first()

        if not entitlement:
            raise serializers.ValidationError("Leave entitlement not found for this year." )

        if working_days > entitlement.available_days:
            raise serializers.ValidationError("Insufficient leave balance.")

        data['working_days'] = working_days
        return data

    def create(self, validated_data):
        employee = self.context['request'].user
        working_days = validated_data.pop('working_days')
        return LeaveRequest.objects.create(employee=employee,working_days=working_days,**validated_data)
