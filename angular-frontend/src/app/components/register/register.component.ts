import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html'
})
export class RegisterComponent {
   registerForm: FormGroup;
  submitted = false;
  passwordsDoNotMatch = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    if (localStorage.getItem('token')) {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit() {
    this.submitted = true;
    const { password, confirmPassword } = this.registerForm.value;

    this.passwordsDoNotMatch = false;

    if (this.registerForm.invalid) {
      return;
    }

    if (password !== confirmPassword) {
      this.passwordsDoNotMatch = true;
      return;
    }

    this.auth.register({ email: this.registerForm.value.email, password }).subscribe({
      next: () => {
        alert('Registered successfully! You can now log in.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        const errorMessage = err.error?.error || 'An unknown error occurred during registration.';
        alert('Registration failed: ' + errorMessage);
      }
    });
  }

  get formControl() {
    return this.registerForm.controls;
  }
}
