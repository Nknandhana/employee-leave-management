
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LeaveService } from '../../services/leave.service';

@Component({
  selector: 'app-apply-leave',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './apply-leave.component.html',
  styleUrl: './apply-leave.component.css'
})
export class ApplyLeaveComponent implements OnInit {

  leaveTypes: any[] = [];

  leaveType: any = '';
  startDate: string = '';
  endDate: string = '';
  reason: string = '';

  workingDays: number = 0;
  errorMessage: string = '';
  successMessage: string = '';

  today: string = new Date().toISOString().split('T')[0];

  constructor(
    private leaveService: LeaveService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadLeaveTypes();
  }

  loadLeaveTypes(): void {
    this.leaveService.getLeaveTypes().subscribe({
      next: (data: any) => {
        console.log('Leave Types:',data)
        this.leaveTypes = data;
      },
      error: (error) => {
        console.log('Error loading leave types', error);
      }
    });
  }

  calculateWorkingDays(): void {

    this.workingDays = 0;
    this.errorMessage = '';

    if (!this.startDate || !this.endDate) {
      return;
    }

    if (this.endDate < this.startDate) {
      this.errorMessage = 'End date must be after start date.';
      return;
    }

    if (
      new Date(this.startDate).getFullYear() !==
      new Date(this.endDate).getFullYear()
    ) {
      this.errorMessage = 'Start date and end date must be in the same year.';
      return;
    }

    let currentDate = new Date(this.startDate);
    let lastDate = new Date(this.endDate);

    while (currentDate <= lastDate) {

      let day = currentDate.getDay();

      if (day !== 0 && day !== 6) {
        this.workingDays++;
      }

      currentDate.setDate(currentDate.getDate() + 1);
    }

    if (this.workingDays === 0) {
      this.errorMessage = 'Please select at least one working day.';
    }
  }

  submitLeave(): void {

    this.errorMessage = '';
    this.successMessage = '';

    this.calculateWorkingDays();

    if (!this.leaveType || !this.startDate ||
        !this.endDate || !this.reason.trim()) {
      this.errorMessage = 'Please fill all fields.';
      return;
    }

    if (this.startDate < this.today) {
      this.errorMessage = 'Start date cannot be in the past.';
      return;
    }

    if (this.errorMessage || this.workingDays === 0) {
      return;
    }

    const leaveData = {
      leave_type: Number(this.leaveType),
      start_date: this.startDate,
      end_date: this.endDate,
      reason: this.reason
    };

    this.leaveService.applyLeave(leaveData).subscribe({
      next: (response: any) => {
        this.successMessage = 'Leave request submitted successfully!';

        this.leaveType = '';
        this.startDate = '';
        this.endDate = '';
        this.reason = '';
        this.workingDays = 0;
      },
      error: (error) => {
        if (error.error) {
          this.errorMessage = JSON.stringify(error.error);
        } else {
          this.errorMessage = 'Unable to submit leave request.';
        }
      }
    });
  }
}
