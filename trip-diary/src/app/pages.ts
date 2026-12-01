import { Component, Input, inject, effect, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store, Activity, Expense, Packing } from './store';
import { PlaceImage } from './place-image';

// Reusable card for displaying trip statistics.
@Component({
  selector: 'app-stat-card',
  standalone: true,
  template: `
    <div class="stat-card">
      <span class="stat-icon">{{ icon }}</span>
      <p>{{ label }}</p>
      <h2>{{ value }}</h2>
    </div>
  `
})
export class StatCard {
  @Input() icon = '';
  @Input() label = '';
  @Input() value: string | number = '';
}

// Dashboard page showing an overview of the trip.
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatCard],
  template: `
    <!-- Display a destination image if one is available -->
    <section
      class="hero"
      [class.has-image]="placeImage.imageUrl()"
      [style.background-image]="heroBackground">

      <p class="eyebrow">YOUR PERSONAL TRAVEL PLANNER</p>

      <h1>{{ store.data().name }}</h1>

      <p>Every great adventure starts with a little planning.</p>

      <a routerLink="/itinerary" class="button">
        Plan your adventure →
      </a>

      <!-- Display the source of the destination photo -->
      @if (placeImage.sourceUrl()) {
        <a
          class="photo-credit"
          [href]="placeImage.sourceUrl()"
          target="_blank"
          rel="noopener noreferrer">
          Image source: Wikipedia
        </a>
      }
    </section>

    <div class="stats-grid">
      <app-stat-card
        icon="✈️"
        label="Days until departure"
        [value]="countdown">
      </app-stat-card>

      <app-stat-card
        icon="📍"
        label="Planned activities"
        [value]="store.data().activities.length">
      </app-stat-card>

      <app-stat-card
        icon="💳"
        label="Remaining budget"
        [value]="'$' + remaining.toFixed(2)">
      </app-stat-card>

      <app-stat-card
        icon="🧳"
        label="Packing progress"
        [value]="packingProgress + '%'">
      </app-stat-card>
    </div>

    <div class="two-column">
      <section class="panel">
        <h2>Trip settings</h2>

        <form (ngSubmit)="saveSettings()">
          <label for="tripName">Trip name</label>
          <input
            id="tripName"
            name="tripName"
            [(ngModel)]="name"
            placeholder="Hokkaido, Paris, Tokyo..."
            required>

          <small>
            Enter a destination to automatically display a photo.
          </small>

          <label for="departure">Departure date</label>
          <input
            id="departure"
            name="departure"
            type="date"
            [(ngModel)]="date">

          <label for="budget">Total budget (USD)</label>
          <input
            id="budget"
            name="budget"
            type="number"
            min="0"
            [(ngModel)]="budget"
            required>

          <button type="submit">Save settings</button>
        </form>
      </section>

      <section class="panel">
        <h2>Upcoming activities</h2>

        @for (activity of upcoming; track activity.id) {
          <div class="list-item">
            <div>
              <strong>{{ activity.title }}</strong>
              <p>{{ activity.location }}</p>
              <small>
                {{ activity.date }} · {{ activity.time }}
              </small>
            </div>
          </div>
        } @empty {
          <div class="empty-state">
            <p>No upcoming activities yet.</p>
            <a routerLink="/itinerary">Add an activity →</a>
          </div>
        }
      </section>
    </div>
  `
})
export class Dashboard {
  store = inject(Store);
  placeImage = inject(PlaceImage);

  name = this.store.data().name;
  date = this.store.data().date;
  budget = this.store.data().budget;

  private previousDestination = '';

  constructor() {
    // Fetch a new image whenever the saved destination changes.
    effect(() => {
      const destination = this.store.data().name;

      if (
        this.store.ready() &&
        destination !== this.previousDestination
      ) {
        this.previousDestination = destination;

        untracked(() => {
          this.placeImage.fetchImage(destination);
        });
      }
    });
  }

  // Add a dark overlay to keep the text readable over the photo.
  get heroBackground(): string | null {
    const image = this.placeImage.imageUrl();

    // Keep the original green background if no image is found.
    if (!image) {
      return null;
    }

    return `linear-gradient(
      90deg,
      rgba(15, 35, 28, 0.85),
      rgba(15, 35, 28, 0.25)
    ), url("${image}")`;
  }

  // Calculate the number of days until departure.
  get countdown(): string | number {
    if (!this.store.data().date) {
      return 'Not set';
    }

    const departure = new Date(
      this.store.data().date + 'T00:00:00'
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days = Math.ceil(
      (departure.getTime() - today.getTime()) / 86400000
    );

    return Math.max(0, days);
  }

  // Calculate how much money is left in the trip budget.
  get remaining() {
    const total = this.store.data().expenses.reduce(
      (sum, expense) => sum + expense.amount, 0
    );

    return this.store.data().budget - total;
  }

  // Calculate the percentage of items already packed.
  get packingProgress() {
    const items = this.store.data().packing;

    if (items.length === 0) {
      return 0;
    }

    const packed = items.filter(item => item.packed).length;

    return Math.round(packed / items.length * 100);
  }

  // Show the next four activities in chronological order.
  get upcoming() {
    const now = new Date();

    return [...this.store.data().activities]
      .filter(activity =>
        new Date(activity.date + 'T' + activity.time) >= now
      )
      .sort((a, b) =>
        (a.date + a.time).localeCompare(b.date + b.time)
      )
      .slice(0, 4);
  }

  // Save trip settings and update the destination photo.
  saveSettings() {
    if (
      !this.name.trim() ||
      !Number.isFinite(this.budget) ||
      this.budget < 0
    ) {
      return;
    }

    this.store.update({
      name: this.name.trim(),
      date: this.date,
      budget: this.budget
    });
  }
}

// Itinerary page for managing daily travel activities.
@Component({
  selector: 'app-itinerary',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-heading">
      <p class="eyebrow">MAKE EVERY DAY COUNT</p>
      <h1>My Itinerary</h1>
      <p>Organize your destinations and daily adventures.</p>
    </div>

    <div class="two-column">
      <section class="panel">
        <h2>{{ editingId ? 'Edit activity' : 'Add activity' }}</h2>

        <form (ngSubmit)="saveActivity()">
          <label for="activityTitle">Activity name</label>
          <input
            id="activityTitle"
            name="title"
            [(ngModel)]="title"
            placeholder="Visit Otaru Canal"
            required>

          <label for="location">Location</label>
          <input
            id="location"
            name="location"
            [(ngModel)]="location"
            placeholder="Otaru, Japan"
            required>

          <label for="activityDate">Date</label>
          <input
            id="activityDate"
            name="date"
            type="date"
            [(ngModel)]="date"
            required>

          <label for="activityTime">Time</label>
          <input
            id="activityTime"
            name="time"
            type="time"
            [(ngModel)]="time"
            required>

          <button type="submit">
            {{ editingId ? 'Save changes' : 'Add activity' }}
          </button>

          @if (editingId) {
            <button
              type="button"
              class="secondary"
              (click)="resetForm()">
              Cancel
            </button>
          }
        </form>
      </section>

      <section class="panel">
        <h2>Planned activities</h2>

        <label for="dateFilter">Filter by date</label>
        <input
          id="dateFilter"
          type="date"
          [(ngModel)]="filterDate">

        @if (filterDate) {
          <button
            class="secondary"
            (click)="filterDate = ''">
            Show all dates
          </button>
        }

        @for (activity of activities; track activity.id) {
          <article class="list-item">
            <div>
              <small>{{ activity.date }} · {{ activity.time }}</small>
              <h3>{{ activity.title }}</h3>
              <p>📍 {{ activity.location }}</p>
            </div>

            <div class="actions">
              <button
                class="secondary"
                (click)="editActivity(activity)">
                Edit
              </button>

              <button
                class="danger"
                (click)="deleteActivity(activity.id)">
                Delete
              </button>
            </div>
          </article>
        } @empty {
          <div class="empty-state">
            No activities found. Start planning your trip!
          </div>
        }
      </section>
    </div>
  `
})
export class Itinerary {
  store = inject(Store);

  title = '';
  location = '';
  date = '';
  time = '';
  filterDate = '';
  editingId = '';

  // Filter activities by date and sort them chronologically.
  get activities() {
    return [...this.store.data().activities]
      .filter(activity =>
        !this.filterDate || activity.date === this.filterDate
      )
      .sort((a, b) =>
        (a.date + a.time).localeCompare(b.date + b.time)
      );
  }

  // Add a new activity or update an existing one.
  saveActivity() {
    if (
      !this.title.trim() ||
      !this.location.trim() ||
      !this.date ||
      !this.time
    ) {
      return;
    }

    const activity: Activity = {
      id: this.editingId || crypto.randomUUID(),
      title: this.title.trim(),
      location: this.location.trim(),
      date: this.date,
      time: this.time
    };

    const current = this.store.data().activities;

    const updated = this.editingId
      ? current.map(item =>
          item.id === this.editingId ? activity : item
        )
      : [...current, activity];

    this.store.update({ activities: updated });
    this.resetForm();
  }

  // Fill the form with the selected activity's information.
  editActivity(activity: Activity) {
    this.editingId = activity.id;
    this.title = activity.title;
    this.location = activity.location;
    this.date = activity.date;
    this.time = activity.time;
  }

  // Remove an activity after confirming with the user.
  deleteActivity(id: string) {
    if (!confirm('Delete this activity?')) {
      return;
    }

    this.store.update({
      activities: this.store.data().activities.filter(
        activity => activity.id !== id
      )
    });

    if (this.editingId === id) {
      this.resetForm();
    }
  }

  // Clear the form after saving or cancelling an edit.
  resetForm() {
    this.editingId = '';
    this.title = '';
    this.location = '';
    this.date = '';
    this.time = '';
  }
}

// Expenses page for tracking travel spending.
@Component({
  selector: 'app-expenses',
  standalone: true,
  imports: [CommonModule, FormsModule, StatCard],
  template: `
    <div class="page-heading">
      <p class="eyebrow">TRAVEL SMARTER</p>
      <h1>Travel Expenses</h1>
      <p>Keep track of your spending along the way.</p>
    </div>

    <div class="stats-grid">
      <app-stat-card
        icon="💰"
        label="Total budget"
        [value]="'$' + store.data().budget.toFixed(2)">
      </app-stat-card>

      <app-stat-card
        icon="💳"
        label="Total spent"
        [value]="'$' + total.toFixed(2)">
      </app-stat-card>

      <app-stat-card
        icon="💵"
        label="Remaining"
        [value]="'$' + remaining.toFixed(2)">
      </app-stat-card>
    </div>

    <section class="panel">
      <h2>Budget usage</h2>

      <progress
        [value]="budgetProgress"
        max="100"
        aria-label="Percentage of travel budget spent">
      </progress>

      <p>{{ budgetProgress.toFixed(1) }}% of your budget used</p>

      @if (remaining < 0) {
        <p class="warning" role="alert">
          You have exceeded your travel budget.
        </p>
      }
    </section>

    <div class="two-column">
      <section class="panel">
        <h2>{{ editingId ? 'Edit expense' : 'Add expense' }}</h2>

        <form (ngSubmit)="saveExpense()">
          <label for="expenseTitle">Expense name</label>
          <input
            id="expenseTitle"
            name="title"
            [(ngModel)]="title"
            placeholder="Airport train ticket"
            required>

          <label for="amount">Amount (USD)</label>
          <input
            id="amount"
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            [(ngModel)]="amount"
            required>

          <label for="category">Category</label>
          <select
            id="category"
            name="category"
            [(ngModel)]="category">

            @for (item of categories; track item) {
              <option [value]="item">{{ item }}</option>
            }
          </select>

          <button type="submit">
            {{ editingId ? 'Save changes' : 'Add expense' }}
          </button>

          @if (editingId) {
            <button
              type="button"
              class="secondary"
              (click)="resetForm()">
              Cancel
            </button>
          }
        </form>
      </section>

      <section class="panel">
        <h2>Expense history</h2>

        <label for="categoryFilter">Filter by category</label>
        <select id="categoryFilter" [(ngModel)]="filter">
          <option value="All">All categories</option>

          @for (item of categories; track item) {
            <option [value]="item">{{ item }}</option>
          }
        </select>

        @for (expense of expenses; track expense.id) {
          <article class="list-item">
            <div>
              <h3>{{ expense.title }}</h3>
              <p>{{ expense.category }}</p>
              <strong>\${{ expense.amount.toFixed(2) }}</strong>
            </div>

            <div class="actions">
              <button
                class="secondary"
                (click)="editExpense(expense)">
                Edit
              </button>

              <button
                class="danger"
                (click)="deleteExpense(expense.id)">
                Delete
              </button>
            </div>
          </article>
        } @empty {
          <div class="empty-state">No expenses recorded.</div>
        }
      </section>
    </div>

    <section class="panel">
      <h2>Spending by category</h2>

      @for (item of breakdown; track item.category) {
        <div class="category-row">
          <div class="category-label">
            <span>{{ item.category }}</span>
            <strong>\${{ item.amount.toFixed(2) }}</strong>
          </div>

          <progress
            [value]="item.amount"
            [max]="total || 1"
            [attr.aria-label]="item.category + ' spending'">
          </progress>
        </div>
      }
    </section>
  `
})
export class Expenses {
  store = inject(Store);

  title = '';
  amount = 0;
  category = 'Food';
  filter = 'All';
  editingId = '';

  categories = [
    'Food',
    'Transportation',
    'Accommodation',
    'Shopping',
    'Entertainment',
    'Other'
  ];

  // Add together all recorded expenses.
  get total() {
    return this.store.data().expenses.reduce(
      (sum, expense) => sum + expense.amount, 0
    );
  }

  // Calculate the remaining travel budget.
  get remaining() {
    return this.store.data().budget - this.total;
  }

  get budgetProgress() {
    const budget = this.store.data().budget;

    if (budget <= 0) {
      return this.total > 0 ? 100 : 0;
    }

    return this.total / budget * 100;
  }

  // Display expenses matching the selected category.
  get expenses() {
    return this.store.data().expenses.filter(
      expense =>
        this.filter === 'All' ||
        expense.category === this.filter
    );
  }

  // Group expenses by category to show spending patterns.
  get breakdown() {
    return this.categories.map(category => ({
      category,
      amount: this.store.data().expenses
        .filter(expense => expense.category === category)
        .reduce((sum, expense) => sum + expense.amount, 0)
    }));
  }

  // Save a new expense or update an existing expense.
  saveExpense() {
    if (
      !this.title.trim() ||
      !Number.isFinite(this.amount) ||
      this.amount <= 0
    ) {
      return;
    }

    const expense: Expense = {
      id: this.editingId || crypto.randomUUID(),
      title: this.title.trim(),
      amount: this.amount,
      category: this.category
    };

    const current = this.store.data().expenses;

    const updated = this.editingId
      ? current.map(item =>
          item.id === this.editingId ? expense : item
        )
      : [...current, expense];

    this.store.update({ expenses: updated });
    this.resetForm();
  }

  // Allow the user to modify a previously recorded expense.
  editExpense(expense: Expense) {
    this.editingId = expense.id;
    this.title = expense.title;
    this.amount = expense.amount;
    this.category = expense.category;
  }

  deleteExpense(id: string) {
    if (!confirm('Delete this expense?')) {
      return;
    }

    this.store.update({
      expenses: this.store.data().expenses.filter(
        expense => expense.id !== id
      )
    });

    if (this.editingId === id) {
      this.resetForm();
    }
  }

  resetForm() {
    this.editingId = '';
    this.title = '';
    this.amount = 0;
    this.category = 'Food';
  }
}

// Packing list page for preparing before departure.
@Component({
  selector: 'app-packing',
  standalone: true,
  imports: [CommonModule, FormsModule, StatCard],
  template: `
    <div class="page-heading">
      <p class="eyebrow">READY FOR TAKEOFF</p>
      <h1>Packing List</h1>
      <p>Make sure nothing gets left behind.</p>
    </div>

    <div class="stats-grid">
      <app-stat-card
        icon="🧳"
        label="Total items"
        [value]="store.data().packing.length">
      </app-stat-card>

      <app-stat-card
        icon="✅"
        label="Packed"
        [value]="packedCount">
      </app-stat-card>

      <app-stat-card
        icon="📋"
        label="Remaining items"
        [value]="store.data().packing.length - packedCount">
      </app-stat-card>
    </div>

    <section class="panel">
      <h2>Packing progress</h2>

      <progress
        [value]="progress"
        max="100"
        aria-label="Packing completion percentage">
      </progress>

      <p aria-live="polite">{{ progress }}% packed</p>

      @if (progress === 100) {
        <p>You're all packed and ready to go!</p>
      }
    </section>

    <div class="two-column">
      <section class="panel">
        <h2>Add an item</h2>

        <form (ngSubmit)="addItem()">
          <label for="packingTitle">Item name</label>
          <input
            id="packingTitle"
            name="title"
            [(ngModel)]="title"
            placeholder="Passport, charger, jacket..."
            required>

          <button type="submit">Add item</button>
        </form>

        <h3>Quick additions</h3>

        <div class="quick-items">
          @for (item of suggestions; track item) {
            <button
              class="secondary"
              (click)="addSuggestion(item)">
              + {{ item }}
            </button>
          }
        </div>
      </section>

      <section class="panel">
        <h2>My checklist</h2>

        <label for="packingFilter">Show items</label>
        <select id="packingFilter" [(ngModel)]="filter">
          <option value="All">All items</option>
          <option value="Packed">Packed</option>
          <option value="Unpacked">Unpacked</option>
        </select>

        @for (item of items; track item.id) {
          <div class="list-item">
            <label class="checkbox-label">
              <input
                type="checkbox"
                [checked]="item.packed"
                (change)="toggleItem(item.id)">

              <span [class.completed]="item.packed">
                {{ item.title }}
              </span>
            </label>

            <button
              class="danger"
              [attr.aria-label]="'Delete ' + item.title"
              (click)="deleteItem(item.id)">
              Delete
            </button>
          </div>
        } @empty {
          <div class="empty-state">No packing items found.</div>
        }
      </section>
    </div>
  `
})
export class PackingList {
  store = inject(Store);

  title = '';
  filter = 'All';

  // Common travel essentials for quick additions.
  suggestions = [
    'Passport',
    'Phone charger',
    'Travel adapter',
    'Toothbrush',
    'Medication',
    'Wallet',
    'Headphones',
    'Jacket'
  ];

  get packedCount() {
    return this.store.data().packing.filter(
      item => item.packed
    ).length;
  }

  // Update packing progress whenever an item changes.
  get progress() {
    const total = this.store.data().packing.length;

    return total === 0
      ? 0
      : Math.round(this.packedCount / total * 100);
  }

  // Filter the checklist by packing status.
  get items() {
    return this.store.data().packing.filter(item => {
      if (this.filter === 'Packed') {
        return item.packed;
      }

      if (this.filter === 'Unpacked') {
        return !item.packed;
      }

      return true;
    });
  }

  // Add a new item to the packing list.
  addItem() {
    if (!this.title.trim()) {
      return;
    }

    const item: Packing = {
      id: crypto.randomUUID(),
      title: this.title.trim(),
      packed: false
    };

    this.store.update({
      packing: [...this.store.data().packing, item]
    });

    this.title = '';
  }

  // Add common travel essentials without creating duplicates.
  addSuggestion(title: string) {
    const exists = this.store.data().packing.some(
      item => item.title.toLowerCase() === title.toLowerCase()
    );

    if (exists) {
      return;
    }

    this.title = title;
    this.addItem();
  }

  // Switch an item between packed and unpacked.
  toggleItem(id: string) {
    this.store.update({
      packing: this.store.data().packing.map(item =>
        item.id === id
          ? { ...item, packed: !item.packed }
          : item
      )
    });
  }

  // Remove an item from the packing list.
  deleteItem(id: string) {
    this.store.update({
      packing: this.store.data().packing.filter(
        item => item.id !== id
      )
    });
  }
}