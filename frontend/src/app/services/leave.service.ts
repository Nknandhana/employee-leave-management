
import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpParams
} from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})

export class LeaveService {

  private apiUrl = 'http://127.0.0.1:8000/api/';

  constructor(private http: HttpClient) {}

  // Login
  login(data: any) {
    return this.http.post<any>(
      this.apiUrl + 'token/',
      data
    );
  }

  // Get JWT Headers
  private getHeaders() {

    const token = localStorage.getItem('access_token');

    return new HttpHeaders({
      Authorization: `Bearer ${token || ''}`
    });
  }

  // Employee: Get Leave Balance
  getBalance() {

    return this.http.get(
      this.apiUrl + 'my-balance/',
      {
        headers: this.getHeaders()
      }
    );
  }

  // Employee: Get Leave Types
  getLeaveTypes() {

    return this.http.get(
      this.apiUrl + 'leave-types/',
      {
        headers: this.getHeaders()
      }
    );
  }

  // Employee: Get My Leave Requests
  getMyRequests() {

    return this.http.get(
      this.apiUrl + 'my-requests/',
      {
        headers: this.getHeaders()
      }
    );
  }

  // Employee: Apply Leave
  applyLeave(data: any) {

    return this.http.post(
      this.apiUrl + 'my-requests/',
      data,
      {
        headers: this.getHeaders()
      }
    );
  }

  // Employee: Cancel Leave
  cancelLeave(id: number) {

    return this.http.post(
      this.apiUrl + 'cancel/' + id + '/',
      {},
      {
        headers: this.getHeaders()
      }
    );
  }

  // Admin: Dashboard Counts
  getAdminCounts() {

    return this.http.get(
      this.apiUrl + 'admin/counts/',
      {
        headers: this.getHeaders()
      }
    );
  }

  // Admin: Search and Filter Requests
  getAdminRequests(
    employee: string = '',
    leaveType: string = '',
    status: string = ''
  ) {

    let params = new HttpParams();

    if (employee) {
      params = params.set('employee', employee);
    }

    if (leaveType) {
      params = params.set('leave_type', leaveType);
    }

    if (status) {
      params = params.set('status', status);
    }

    return this.http.get(
      this.apiUrl + 'admin/requests/',
      {
        headers: this.getHeaders(),
        params: params
      }
    );
  }

  // Admin: Approve Leave
  approveLeave(id: number) {

    return this.http.post(
      this.apiUrl + 'admin/approve/' + id + '/',
      {},
      {
        headers: this.getHeaders()
      }
    );
  }

  // Admin: Reject Leave
  rejectLeave(id: number) {

    return this.http.post(
      this.apiUrl + 'admin/reject/' + id + '/',
      {},
      {
        headers: this.getHeaders()
      }
    );
  }

  // Admin: Get Employees
  getEmployees() {

    return this.http.get(
      this.apiUrl + 'admin/employees/',
      {
        headers: this.getHeaders()
      }
    );
  }

  // Admin: Create Leave Type
  createLeaveType(data: any) {

    return this.http.post(
      this.apiUrl + 'admin/leave-types/',
      data,
      {
        headers: this.getHeaders()
      }
    );
  }

  // Admin: Create Leave Entitlement
  createEntitlement(data: any) {

    return this.http.post(
      this.apiUrl + 'admin/entitlements/',
      data,
      {
        headers: this.getHeaders()
      }
    );
  }

  // Admin: Get Leave Entitlements
  getEntitlements() {

    return this.http.get(
      this.apiUrl + 'admin/entitlements/',
      {
        headers: this.getHeaders()
      }
    );
  }

}
