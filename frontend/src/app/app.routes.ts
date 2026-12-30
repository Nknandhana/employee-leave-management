import { Routes } from '@angular/router';

import { LoginComponent } from './pages/login/login.component';
import { EmployeeDashboardComponent } from './pages/employee-dashboard/employee-dashboard.component';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard.component';
import { ApplyLeaveComponent } from './pages/apply-leave/apply-leave.component';
import { LeaveHistoryComponent } from './pages/leave-history/leave-history.component';
import { AdminManagementComponent } from './pages/admin-management/admin-management.component';


export const routes: Routes = [

  { path: '', component: LoginComponent },
  { path: 'employee-dashboard', component: EmployeeDashboardComponent },
  { path: 'admin-dashboard', component: AdminDashboardComponent },
  { path: 'apply-leave', component: ApplyLeaveComponent },
  { path: 'leave-history', component: LeaveHistoryComponent },
  {
  path: 'admin-management',
  component: AdminManagementComponent
},
  { path: '**', redirectTo: '' }

];