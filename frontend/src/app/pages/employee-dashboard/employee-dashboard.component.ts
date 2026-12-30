
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LeaveService } from '../../services/leave.service';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './employee-dashboard.component.html',
  styleUrl: './employee-dashboard.component.css'
})
export class EmployeeDashboardComponent implements OnInit {

  balances: any[] = [];
  requests: any[] = [];

  constructor(private leaveService: LeaveService) {}

  ngOnInit(): void {
    this.loadBalance();
    this.loadRequests();
  }

  loadBalance(): void {
    this.leaveService.getBalance().subscribe({
      next: (data: any) => {
        this.balances = data;
      },
      error: (error) => {
        console.log('Error loading leave balance', error);
      }
    });
  }

  loadRequests(): void {
    this.leaveService.getMyRequests().subscribe({
      next: (data: any) => {
        this.requests = data;
      },
      error: (error) => {
        console.log('Error loading leave requests', error);
      }
    });
  }
}
