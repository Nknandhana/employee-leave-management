
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LeaveService } from '../../services/leave.service';

@Component({
  selector: 'app-admin-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-management.component.html',
  styleUrl: './admin-management.component.css'
})
export class AdminManagementComponent implements OnInit {

  employees: any[] = [];
  leaveTypes: any[] = [];
  entitlements: any[] = [];

  leaveName: string = '';
  description: string = '';

  employee: string = '';
  leaveType: string = '';
  year: number = new Date().getFullYear();
  totalDays: number = 0;

  message: string = '';
  errorMessage: string = '';

  constructor(private leaveService: LeaveService) {}

  ngOnInit(): void {
    this.loadEmployees();
    this.loadLeaveTypes();
    this.loadEntitlements();
  }

  loadEmployees(): void {
    this.leaveService.getEmployees().subscribe({
      next: (data: any) => this.employees = data,
      error: (error) => console.log(error)
    });
  }

  loadLeaveTypes(): void {
    this.leaveService.getLeaveTypes().subscribe({
      next: (data: any) => this.leaveTypes = data,
      error: (error) => console.log(error)
    });
  }

  loadEntitlements(): void {
    this.leaveService.getEntitlements().subscribe({
      next: (data: any) => this.entitlements = data,
      error: (error) => console.log(error)
    });
  }

  createLeaveType(): void {

    const data = {
      name: this.leaveName,
      description: this.description
    };

    this.leaveService.createLeaveType(data).subscribe({
      next: () => {
        this.message = 'Leave type created successfully.';
        this.errorMessage = '';
        this.leaveName = '';
        this.description = '';
        this.loadLeaveTypes();
      },
      error: (error) => {
        this.errorMessage = 'Unable to create leave type.';
        console.log(error);
      }
    });
  }

  createEntitlement(): void {

    const data = {
      employee: Number(this.employee),
      leave_type: Number(this.leaveType),
      year: this.year,
      total_days: this.totalDays
    };

    this.leaveService.createEntitlement(data).subscribe({
      next: () => {
        this.message = 'Leave entitlement assigned successfully.';
        this.errorMessage = '';
        this.loadEntitlements();
      },
      error: (error) => {
        this.errorMessage = 'Unable to assign entitlement.';
        console.log(error);
      }
    });
  }
}
