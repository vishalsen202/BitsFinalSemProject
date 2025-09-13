import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss'],
})
export class ResetPasswordComponent {

  resetPasswordForm: FormGroup;
  email: any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private auth: AuthService
  ) {
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.email = navigation.extras.state['email'];
    }
    this.resetPasswordForm = this.fb.group(
      {
        newPassword: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
      },
      { validator: this.passwordMatchValidator }
    );
  }

  ngOnInit(): void {
    if (!this.email) {
      alert('Password reset link is invalid or expired. Please try again.');
      this.router.navigate(['/login']);
    }
  }

  passwordMatchValidator(form: FormGroup) {
    return form.get('newPassword')?.value === form.get('confirmPassword')?.value
      ? null
      : { mismatch: true };
  }

  get formControls() {
    return this.resetPasswordForm.controls;
  }

  onSubmit() {
    this.resetPasswordForm.markAllAsTouched();
    if (this.resetPasswordForm.invalid) {
      return;
    }
    this.auth
      .resetPassword(this.email, this.resetPasswordForm.value.newPassword)
      .subscribe({
        next: (res) => {
          alert('Password has been reset successfully. Please login.');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          const errorMessage =
            err.error?.error || 'Failed to reset password. Please try again.';
          alert(errorMessage);
        },
      });
  }
}
