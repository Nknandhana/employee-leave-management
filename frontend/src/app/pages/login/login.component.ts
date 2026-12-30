
import { Component } from '@angular/core';

import { CommonModule } from '@angular/common';

import { FormsModule } from '@angular/forms';

import { Router } from '@angular/router';

import { LeaveService } from '../../services/leave.service';


@Component({

  selector: 'app-login',

  standalone: true,

  imports: [CommonModule, FormsModule],

  templateUrl: './login.component.html',

  styleUrl: './login.component.css'

})


export class LoginComponent {

  username = '';

  password = '';

  errorMessage = '';

  loading = false;

  constructor(
    private leaveService: LeaveService,
    private router: Router
  ) {}

  login() {

    this.errorMessage = '';
    this.loading = true;

    this.leaveService.login({

      username: this.username,
      password: this.password

    }).subscribe({

      
next: (response) => {

  localStorage.setItem('access_token', response.access);
  localStorage.setItem('refresh_token', response.refresh);

  this.loading = false;

  if (response.is_staff || response.is_superuser) {

    this.router.navigate(['/admin-dashboard']);

  } else {

    this.router.navigate(['/employee-dashboard']);

  }

},


      error: () => {

        this.loading = false;

        this.errorMessage =
          'Invalid username or password';

      }

    });

  }

}
