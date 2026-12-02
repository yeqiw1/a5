import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Store, Trip } from './store';

@Component({
  selector: 'app-trips',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-heading">
      <p class="eyebrow">YOUR NEXT ADVENTURE AWAITS</p>
      <h1>My Trips</h1>
      <p>Create, organize and manage all your upcoming adventures.</p>
    </div>

    <!-- Display a summary of all saved trips -->
    <section class="panel">
      <h2>Your adventures</h2>
      <p>
        You have {{ store.trips().length }}
        saved {{ store.trips().length === 1 ? 'trip' : 'trips' }}.
      </p>

      <p>
        Currently planning:
        <strong>{{ store.data().name }}</strong>
      </p>
    </section>

    <div class="two-column">

      <!-- Form for creating a new trip -->
      <section class="panel">
        <h2>Create a new trip</h2>

        <form (ngSubmit)="createTrip()" novalidate>
          <label for="newTripName">Destination</label>
          <input
            id="newTripName"
            name="name"
            [(ngModel)]="name"
            placeholder="Paris, Tokyo, Hokkaido..."
            required>

          <small>
            Each trip will have its own itinerary, expenses
            and packing list.
          </small>

          <label for="newTripDate">Departure date</label>
          <input
            id="newTripDate"
            name="date"
            type="date"
            [(ngModel)]="date">

          <label for="newTripBudget">Total budget (USD)</label>
          <input
            id="newTripBudget"
            name="budget"
            type="number"
            min="0"
            step="0.01"
            [(ngModel)]="budget"
            required>

          <!-- Explain invalid inputs to the user -->
          @if (errorMessage) {
            <p class="warning" role="alert">
              {{ errorMessage }}
            </p>
          }

          <button type="submit" [disabled]="busy">
            + Create trip
          </button>
        </form>
      </section>

      <!-- Display all saved trips -->
      <section class="panel">
        <h2>Saved trips</h2>

        <div class="trip-list">
          @for (trip of store.trips(); track trip.id) {

            <article
              class="trip-card"
              [class.active-trip]="
                trip.id === store.activeTripId()
              ">

              <div class="trip-card-header">
                <div>
                  <h3>✈️ {{ trip.name }}</h3>

                  @if (trip.date) {
                    <p>
                      Departure:
                      {{ trip.date | date:'MMM d, y':'UTC' }}
                    </p>
                  } @else {
                    <p>Departure date not set</p>
                  }
                </div>

                <!-- Identify the currently selected trip -->
                @if (trip.id === store.activeTripId()) {
                  <span class="trip-status">
                    Active
                  </span>
                }
              </div>

              <!-- Show a quick overview of each trip -->
              <div class="trip-details">
                <div>
                  <small>Total budget</small>
                  <strong>{{ currency(trip.budget) }}</strong>
                </div>

                <div>
                  <small>Remaining budget</small>
                  <strong>
                    {{ currency(remaining(trip)) }}
                  </strong>
                </div>

                <div>
                  <small>Planned activities</small>
                  <strong>{{ trip.activities.length }}</strong>
                </div>

                <div>
                  <small>Packing progress</small>
                  <strong>{{ packingProgress(trip) }}%</strong>
                </div>
              </div>

              <progress
                [value]="packingProgress(trip)"
                max="100"
                [attr.aria-label]="
                  trip.name + ' packing progress'
                ">
              </progress>

              @if (overspent(trip) > 0) {
                <p class="warning">
                  Over budget by
                  {{ currency(overspent(trip)) }}
                </p>
              }

              <div class="trip-actions">
                <button
                  type="button"
                  [disabled]="busy"
                  (click)="openTrip(trip.id)">
                  @if (trip.id === store.activeTripId()) {
                    Continue planning →
                  } @else {
                    Open trip →
                  }
                </button>

                <button
                  type="button"
                  class="danger"
                  [disabled]="busy"
                  [attr.aria-label]="'Delete ' + trip.name"
                  (click)="deleteTrip(trip)">
                  Delete
                </button>
              </div>

            </article>

          } @empty {
            <div class="empty-state">
              No saved trips yet. Create your first adventure!
            </div>
          }
        </div>
      </section>

    </div>
  `
})
export class Trips {
  store = inject(Store);
  router = inject(Router);

  name = '';
  date = '';
  budget: number | null = 1000;

  errorMessage = '';
  busy = false;

  // Format budget values as US currency.
  currency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  // Calculate the total spending for an individual trip.
  totalSpent(trip: Trip): number {
    return trip.expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );
  }

  // Keep the remaining budget from becoming negative.
  remaining(trip: Trip): number {
    return Math.max(
      0,
      trip.budget - this.totalSpent(trip)
    );
  }

  // Calculate how much the trip is over budget.
  overspent(trip: Trip): number {
    return Math.max(
      0,
      this.totalSpent(trip) - trip.budget
    );
  }

  // Calculate packing progress separately for every trip.
  packingProgress(trip: Trip): number {
    if (trip.packing.length === 0) {
      return 0;
    }

    const packed = trip.packing.filter(
      item => item.packed
    ).length;

    return Math.round(
      packed / trip.packing.length * 100
    );
  }

  // Validate the form before creating a new trip.
  async createTrip() {
    this.errorMessage = '';

    if (this.busy) {
      return;
    }

    if (!this.name.trim()) {
      this.errorMessage = 'Please enter a destination.';
      return;
    }

    if (
      this.budget === null ||
      !Number.isFinite(this.budget)
    ) {
      this.errorMessage = 'Please enter a valid budget.';
      return;
    }

    if (this.budget < 0) {
      this.errorMessage = 'The budget cannot be negative.';
      return;
    }

    this.busy = true;

    try {
      // Create and select the new trip.
      await this.store.createTrip(
        this.name.trim(),
        this.date,
        Math.round(this.budget * 100) / 100
      );

      if (this.store.error()) {
        return;
      }

      // Reset the form after creating the trip.
      this.name = '';
      this.date = '';
      this.budget = 1000;

      // Open the dashboard for the newly created trip.
      await this.router.navigate(['/']);

    } finally {
      this.busy = false;
    }
  }

  // Switch to an existing trip and open its dashboard.
  async openTrip(id: string) {
    if (this.busy) {
      return;
    }

    this.busy = true;

    try {
      await this.store.selectTrip(id);

      if (!this.store.error()) {
        await this.router.navigate(['/']);
      }

    } finally {
      this.busy = false;
    }
  }

  // Confirm before permanently deleting a trip and its data.
  async deleteTrip(trip: Trip) {
    if (this.busy) {
      return;
    }

    const confirmed = confirm(
      `Delete "${trip.name}"?\n\n` +
      'Its itinerary, expenses and packing list ' +
      'will also be deleted. This cannot be undone.'
    );

    if (!confirmed) {
      return;
    }

    this.busy = true;

    try {
      await this.store.deleteTrip(trip.id);
    } finally {
      this.busy = false;
    }
  }
}