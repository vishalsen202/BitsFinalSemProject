import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent {
  loginForm: FormGroup;
  forgotPasswordForm: FormGroup;
  otpForm: FormGroup;
  showForgotPassword = false;
  showOtpForm = false;
  otpToken: string = '';

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });

    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  ngOnInit(): void {
    if (localStorage.getItem('token')) {
      this.router.navigate(['/dashboard']);
    }
  }

    toggleForgotPassword() {
    this.showForgotPassword = !this.showForgotPassword;
    this.showOtpForm = false;
  }

  onSubmit() {
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) return;

    this.auth.login(this.loginForm.value).subscribe({
      next: () => {
        localStorage.setItem('emailId', this.loginForm.get('email')?.value);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        const errorMessage = err.error?.error || 'An unknown error occurred during login.';
        alert('Login failed: ' + errorMessage);
      }
    });
  }

   onForgotPasswordSubmit() {
    this.forgotPasswordForm.markAllAsTouched();
    if (this.forgotPasswordForm.invalid) return;

    this.auth.forgotPassword(this.forgotPasswordForm.value.email).subscribe({
      next: (res) => {
        alert('OTP has been sent to your email.');
        this.showOtpForm = true;
      },
      error: (err) => {
        const errorMessage = err.error?.error || 'Something went wrong while sending OTP.';
        alert(errorMessage);
      }
    });
  }

   onOtpSubmit() {
    this.otpForm.markAllAsTouched();
    if (this.otpForm.invalid) return;

    const userEmail = this.forgotPasswordForm.value.email;

    this.auth.verifyOtp(userEmail, this.otpForm.value.otp.trim()).subscribe({
      next: (res) => {
        alert('OTP verified. You can now reset your password.');
        this.router.navigate(['/reset-password'], { state: { email: userEmail } });
      },
      error: (err) => {
        const errorMessage = err.error?.error || 'Invalid OTP. Please try again.';
        alert(errorMessage);
      }
    });
  }

  get formControls() {
    return this.loginForm.controls;
  }

  get forgotFormControls() {
    return this.forgotPasswordForm.controls;
  }

  get otpFormControls() {
    return this.otpForm.controls;
  }
}
