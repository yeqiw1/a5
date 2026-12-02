import { Injectable, signal, computed } from '@angular/core';

export interface Activity {
  id: string;
  date: string;
  time: string;
  title: string;
  location: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
}

export interface Packing {
  id: string;
  title: string;
  packed: boolean;
}

// Each trip has its own settings, activities, expenses and packing list.
export interface Trip {
  id: string;
  name: string;
  date: string;
  budget: number;
  activities: Activity[];
  expenses: Expense[];
  packing: Packing[];
}

// Store all trips together with the currently selected trip.
interface SavedData {
  trips: Trip[];
  activeTripId: string;
}

@Injectable({
  providedIn: 'root'
})
export class Store {

  trips = signal<Trip[]>([]);
  activeTripId = signal('');

  ready = signal(false);
  error = signal('');

  private db: Promise<IDBDatabase>;

  // Provide the selected trip to all existing pages.
  data = computed<Trip>(() => {
    return this.trips().find(
      trip => trip.id === this.activeTripId()
    ) ?? this.emptyTrip();
  });

  constructor() {
    // Open the existing IndexedDB database.
    this.db = new Promise((resolve, reject) => {
      const request = indexedDB.open('trip-diary', 1);

      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains('trips')) {
          request.result.createObjectStore('trips');
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    this.load();
  }

  // Default trip structure used when no trip is selected.
  private emptyTrip(): Trip {
    return {
      id: '',
      name: 'My next adventure',
      date: '',
      budget: 1000,
      activities: [],
      expenses: [],
      packing: []
    };
  }

  // Create a new trip with its own unique ID.
  private makeTrip(
    name: string,
    date: string,
    budget: number
  ): Trip {
    return {
      id: crypto.randomUUID(),
      name: name.trim(),
      date,
      budget,
      activities: [],
      expenses: [],
      packing: []
    };
  }

  // Load saved trips from IndexedDB.
  private async load() {
    try {
      const db = await this.db;

      const request = db
        .transaction('trips')
        .objectStore('trips')
        .get('current');

      const result = await new Promise<any>(
        (resolve, reject) => {
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        }
      );

      if (result && Array.isArray(result.trips)) {

        // Load the new multiple-trip data format.
        this.trips.set(result.trips);

        const activeTrip = result.trips.find(
          (trip: Trip) => trip.id === result.activeTripId
        );

        this.activeTripId.set(
          activeTrip?.id || result.trips[0]?.id || ''
        );

      } else if (result) {

        // Migrate the original single-trip data without losing it.
        const migratedTrip: Trip = {
          id: crypto.randomUUID(),
          name: result.name || 'My next adventure',
          date: result.date || '',
          budget: result.budget ?? 1000,
          activities: result.activities || [],
          expenses: result.expenses || [],
          packing: result.packing || []
        };

        this.trips.set([migratedTrip]);
        this.activeTripId.set(migratedTrip.id);

        await this.save();

      } else {

        // Create a default trip for first-time users.
        const firstTrip = this.makeTrip(
          'My next adventure',
          '',
          1000
        );

        this.trips.set([firstTrip]);
        this.activeTripId.set(firstTrip.id);

        await this.save();
      }

      this.ready.set(true);

    } catch (error) {
      console.error('Failed to load trips:', error);

      this.error.set(
        'Storage unavailable. Changes cannot be saved.'
      );
    }
  }

  // Save all trips and remember the currently selected trip.
  private async save(): Promise<boolean> {
    try {
      const db = await this.db;

      const transaction = db.transaction(
        'trips',
        'readwrite'
      );

      const savedData: SavedData = {
        trips: this.trips(),
        activeTripId: this.activeTripId()
      };

      transaction.objectStore('trips').put(
        savedData,
        'current'
      );

      await new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
      });

      this.error.set('');
      return true;

    } catch (error) {
      console.error('Failed to save trips:', error);

      this.error.set(
        'Could not save changes. Please try again.'
      );

      return false;
    }
  }

  // Update only the currently selected trip.
  // Existing itinerary, expenses and packing pages use this method.
  async update(patch: Partial<Omit<Trip, 'id'>>) {
    if (!this.ready()) {
      return;
    }

    const selectedId = this.activeTripId();

    if (!selectedId) {
      return;
    }

    this.trips.update(trips =>
      trips.map(trip =>
        trip.id === selectedId
          ? { ...trip, ...patch }
          : trip
      )
    );

    await this.save();
  }

  // Create a separate trip and make it the active trip.
  async createTrip(
    name: string,
    date: string,
    budget: number
  ) {
    if (
      !this.ready() ||
      !name.trim() ||
      !Number.isFinite(budget) ||
      budget < 0
    ) {
      return;
    }

    const newTrip = this.makeTrip(name, date, budget);

    this.trips.update(trips => [
      ...trips,
      newTrip
    ]);

    this.activeTripId.set(newTrip.id);

    await this.save();
  }

  // Switch between saved trips.
  async selectTrip(id: string) {
    if (!this.ready()) {
      return;
    }

    const exists = this.trips().some(
      trip => trip.id === id
    );

    if (!exists) {
      return;
    }

    this.activeTripId.set(id);

    await this.save();
  }

  // Remove a trip and all of its associated data.
  async deleteTrip(id: string) {
    if (!this.ready()) {
      return;
    }

    const exists = this.trips().some(
      trip => trip.id === id
    );

    if (!exists) {
      return;
    }

    const remainingTrips = this.trips().filter(
      trip => trip.id !== id
    );

    // Keep at least one trip so the existing pages remain usable.
    if (remainingTrips.length === 0) {
      remainingTrips.push(
        this.makeTrip('My next adventure', '', 1000)
      );
    }

    this.trips.set(remainingTrips);

    // Select another trip if the active trip was deleted.
    if (this.activeTripId() === id) {
      this.activeTripId.set(remainingTrips[0].id);
    }

    await this.save();
  }
}