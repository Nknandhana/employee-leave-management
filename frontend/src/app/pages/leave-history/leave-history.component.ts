
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LeaveService } from '../../services/leave.service';

@Component({
  selector: 'app-leave-history',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './leave-history.component.html',
  styleUrl: './leave-history.component.css'
})
export class LeaveHistoryComponent implements OnInit {

  requests: any[] = [];
  errorMessage: string = '';
  successMessage: string = '';

  today: string = new Date().toISOString().split('T')[0];

  constructor(private leaveService: LeaveService) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {

    this.leaveService.getMyRequests().subscribe({
      next: (data: any) => {
        this.requests = data;
      },
      error: (error) => {
        console.log('Error loading leave history', error);
        this.errorMessage = 'Unable to load leave history.';
      }
    });
  }

  cancelLeave(id: number): void {

    const confirmCancel = confirm('Are you sure you want to cancel this leave?');

    if (!confirmCancel) {
      return;
    }

    this.leaveService.cancelLeave(id).subscribe({
      next: (response: any) => {
        this.successMessage = 'Leave cancelled successfully.';
        this.errorMessage = '';

        this.loadRequests();
      },
      error: (error) => {
        this.errorMessage = 'Unable to cancel leave request.';
        this.successMessage = '';
        console.log(error);
      }
    });
  }

  canCancel(request: any): boolean {

    return (
      (request.status === 'Pending' || request.status === 'Approved') &&
      request.start_date > this.today
    );
  }
}
