
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LeaveService } from '../../services/leave.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {

  counts: any = {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  };

  requests: any[] = [];

  errorMessage: string = '';
  successMessage: string = '';

  constructor(private leaveService: LeaveService) {}

  ngOnInit(): void {
  this.loadCounts();
  this.loadRequests();
  this.loadLeaveTypes();
}

  loadCounts(): void {

    this.leaveService.getAdminCounts().subscribe({
      next: (data: any) => {
        this.counts = data;
      },
      error: (error) => {
        console.log('Error loading counts', error);
        this.errorMessage = 'Unable to load dashboard counts.';
      }
    });
  }

  loadRequests(): void {

    this.leaveService.getAdminRequests().subscribe({
      next: (data: any) => {
        this.requests = data;
      },
      error: (error) => {
        console.log('Error loading requests', error);
        this.errorMessage = 'Unable to load leave requests.';
      }
    });
  }

  approveLeave(id: number): void {

    if (!confirm('Are you sure you want to approve this leave?')) {
      return;
    }

    this.leaveService.approveLeave(id).subscribe({
      next: () => {
        this.successMessage = 'Leave approved successfully.';
        this.errorMessage = '';
        this.loadCounts();
        this.loadRequests();
      },
      error: (error) => {
        this.errorMessage = 'Unable to approve leave.';
        console.log(error);
      }
    });
  }

  rejectLeave(id: number): void {

    if (!confirm('Are you sure you want to reject this leave?')) {
      return;
    }

    this.leaveService.rejectLeave(id).subscribe({
      next: () => {
        this.successMessage = 'Leave rejected successfully.';
        this.errorMessage = '';
        this.loadCounts();
        this.loadRequests();
      },
      error: (error) => {
        this.errorMessage = 'Unable to reject leave.';
        console.log(error);
      }
    });
  }

  searchEmployee: string = '';
selectedLeaveType: string = '';
selectedStatus: string = '';

leaveTypes: any[] = [];

loadLeaveTypes(): void {

  this.leaveService.getLeaveTypes().subscribe({
    next: (data: any) => {
      this.leaveTypes = data;
    },
    error: (error) => {
      console.log('Error loading leave types', error);
    }
  });
}

searchRequests(): void {

  this.leaveService.getAdminRequests(
    this.searchEmployee,
    this.selectedLeaveType,
    this.selectedStatus
  ).subscribe({
    next: (data: any) => {
      this.requests = data;
    },
    error: (error) => {
      console.log('Error filtering requests', error);
    }
  });
}

clearFilters(): void {

  this.searchEmployee = '';
  this.selectedLeaveType = '';
  this.selectedStatus = '';

  this.loadRequests();
}
}
