
from django.db import models
from django.contrib.auth.models import User


class LeaveType(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.name

class LeaveEntitlement(models.Model):
    employee = models.ForeignKey(User,on_delete=models.CASCADE,related_name='leave_entitlements')
    leave_type = models.ForeignKey(LeaveType,on_delete=models.CASCADE)
    year = models.IntegerField()
    total_days = models.PositiveIntegerField()
    used_days = models.PositiveIntegerField(default=0)

    @property
    def available_days(self):
        return self.total_days - self.used_days

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['employee', 'leave_type', 'year'],
                name='unique_employee_leave_year'
            )
        ]

        def __str__(self):
            return self.employee.username + "-" + self.leave_type.name + "-" + self.year


class LeaveRequest(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
        ('Cancelled', 'Cancelled'),
    ]
    employee = models.ForeignKey( User, on_delete=models.CASCADE,related_name='leave_requests')
    leave_type = models.ForeignKey(LeaveType,on_delete=models.CASCADE  )
    start_date = models.DateField()
    end_date = models.DateField()
    reason = models.TextField()
    working_days = models.PositiveIntegerField()
    status = models.CharField( max_length=20, choices=STATUS_CHOICES, default='Pending'  )
    reviewed_by = models.ForeignKey( User, on_delete=models.SET_NULL, null=True, blank=True, related_name='reviewed_leave_requests')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.employee.username + "-" +self.status

   
