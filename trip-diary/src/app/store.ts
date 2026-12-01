import { Injectable, signal } from '@angular/core';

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

interface Trip {
  name: string;
  date: string;
  budget: number;
  activities: Activity[];
  expenses: Expense[];
  packing: Packing[];
}

@Injectable({
  providedIn: 'root'
})
export class Store {
  data = signal<Trip>({
    name: 'My next adventure',
    date: '',
    budget: 1000,
    activities: [],
    expenses: [],
    packing: []
  });

  ready = signal(false);
  error = signal('');

  private db: Promise<IDBDatabase>;

  constructor() {
    // Open the database or create it if it does not exist.
    this.db = new Promise((resolve, reject) => {
      const request = indexedDB.open('trip-diary', 1);

      request.onupgradeneeded = () => {
        request.result.createObjectStore('trips');
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    this.load();
  }

  // Load previously saved trip information.
  private async load() {
    try {
      const db = await this.db;

      const request = db
        .transaction('trips')
        .objectStore('trips')
        .get('current');

      const result = await new Promise<Trip | undefined>(
        (resolve, reject) => {
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        }
      );

      if (result) {
        this.data.set(result);
      }

      this.ready.set(true);
    } catch {
      this.error.set(
        'Storage unavailable. Changes cannot be saved.'
      );
    }
  }

  // Update the trip and save the changes to IndexedDB.
  async update(patch: Partial<Trip>) {
    if (!this.ready()) {
      return;
    }

    this.data.update(data => ({
      ...data,
      ...patch
    }));

    try {
      const db = await this.db;
      const transaction = db.transaction('trips', 'readwrite');

      transaction.objectStore('trips').put(
        this.data(),
        'current'
      );

      await new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
      });

      this.error.set('');
    } catch {
      this.error.set(
        'Could not save changes. Please try again.'
      );
    }
  }
}