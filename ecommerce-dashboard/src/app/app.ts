import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('ecommerce-dashboard');
  private authService = inject(AuthService);
  
  ngOnInit() {
    // Initialize auth service to set up auth state listener
    // This ensures the auth state is restored on app load
  }
}
