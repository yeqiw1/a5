import { Component, inject } from '@angular/core';
import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';
import { Store } from './store';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <!-- Shared navigation bar across all pages -->
    <header class="site-header">
      <div class="nav-container">

        <a routerLink="/" class="brand">
          <span class="brand-icon">✈</span>
          Trip<span class="brand-accent">Diary</span>
        </a>

        <nav aria-label="Main navigation">
          <a
            routerLink="/"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page">
            Dashboard
          </a>

          <a
            routerLink="/itinerary"
            routerLinkActive="active"
            ariaCurrentWhenActive="page">
            Itinerary
          </a>

          <a
            routerLink="/expenses"
            routerLinkActive="active"
            ariaCurrentWhenActive="page">
            Expenses
          </a>

          <a
            routerLink="/packing"
            routerLinkActive="active"
            ariaCurrentWhenActive="page">
            Packing List
          </a>
        </nav>

      </div>
    </header>

    <!-- Allow keyboard users to skip the navigation -->
    <a href="#main-content" class="skip-link">
      Skip to main content
    </a>

    <main id="main-content" class="main-container" tabindex="-1">

      <!-- Display an error if the database cannot save data -->
      @if (store.error()) {
        <div class="error-banner" role="alert">
          {{ store.error() }}
        </div>
      }

      <!-- Wait for saved data before displaying the pages -->
      @if (store.ready()) {
        <router-outlet></router-outlet>
      } @else if (!store.error()) {
        <div class="loading-state" role="status">
          Loading your trip...
        </div>
      }

    </main>

    <!-- Shared footer at the bottom of the website -->
    <footer class="site-footer">
      <div class="footer-container">
        <div>
          <strong>TripDiary</strong>
          <p>Plan better. Travel happier.</p>
        </div>

        <div class="footer-info">
          <p>Your personal travel companion.</p>
          <small>Your trip data is stored on this device.</small>
        </div>
      </div>
    </footer>
  `
})
export class App {
  // Access the shared storage service.
  store = inject(Store);
}