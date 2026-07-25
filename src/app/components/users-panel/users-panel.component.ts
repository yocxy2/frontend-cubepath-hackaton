import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService, User } from '@src/app/services/auth.service';
import { ConfirmationService, MessageService } from 'primeng/api';

@Component({
  selector: 'app-users-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './users-panel.component.html',
  styleUrl: './users-panel.component.scss'
})
export class UsersPanelComponent implements OnInit {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  users: User[] = [];
  showCreateForm = false;
  editingUserId: string | null = null;

  userForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: [''], // Removed required validator since it's optional for edits
    role: ['user', Validators.required]
  });

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.authService.getUsers().subscribe({
      next: (data) => this.users = data,
      error: (err) => console.error(err)
    });
  }

  toggleCreateForm() {
    this.showCreateForm = !this.showCreateForm;
    if (!this.showCreateForm) {
      this.resetForm();
    }
  }

  resetForm() {
    this.editingUserId = null;
    this.userForm.reset({ role: 'user' });
    this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.userForm.get('password')?.updateValueAndValidity();
  }

  editUser(user: User) {
    this.editingUserId = user._id;
    this.userForm.patchValue({
      name: user.name,
      email: user.email,
      role: user.role,
      password: '' // Don't show password
    });

    // Password is not required when editing
    this.userForm.get('password')?.clearValidators();
    this.userForm.get('password')?.updateValueAndValidity();

    this.showCreateForm = true;
  }

  saveUser() {
    if (this.userForm.valid) {
      const payload = this.userForm.value;
      if (!payload.password) {
        delete payload.password; // Don't send empty password if editing
      }

      if (this.editingUserId) {
        this.authService.updateUser(this.editingUserId, payload).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'User updated successfully' });
            this.loadUsers();
            this.showCreateForm = false;
            this.resetForm();
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.error || 'Failed to update user' });
          }
        });
      } else {
        this.authService.register(payload).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'User created successfully' });
            this.loadUsers();
            this.showCreateForm = false;
            this.resetForm();
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.error || 'Failed to create user' });
          }
        });
      }
    }
  }

  copyId(id: string) {
    navigator.clipboard.writeText(id).then(() => {
      this.messageService.add({ severity: 'info', summary: 'Copied', detail: 'User ID copied to clipboard' });
    });
  }

  deleteUser(user: User) {
    this.confirmationService.confirm({
      header: 'Confirm Delete',
      message: `Are you sure you want to delete "${user.name}"?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Accept',
      rejectLabel: 'Cancel',
      acceptIcon: 'none',
      rejectIcon: 'none',
      defaultFocus: 'none',
      accept: () => {
        this.authService.deleteUser(user._id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'User deleted successfully' });
            this.loadUsers();
          },
          error: (err) => {
            const detail = err?.error?.error || 'Failed to delete user';
            this.messageService.add({ severity: 'error', summary: 'Error', detail });
          }
        });
      }
    });
  }
}
