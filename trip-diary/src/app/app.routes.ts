import { Routes } from '@angular/router';
import {
  Dashboard,
  Itinerary,
  Expenses,
  PackingList
} from './pages';
import { Trips } from './trips';

// Define the navigation routes for TripDiary.
export const routes: Routes = [
  {
    // Display the selected trip's dashboard.
    path: '',
    component: Dashboard,
    title: 'Dashboard | TripDiary'
  },
  {
    // Create and manage multiple saved trips.
    path: 'trips',
    component: Trips,
    title: 'My Trips | TripDiary'
  },
  {
    // View and organize the selected trip's activities.
    path: 'itinerary',
    component: Itinerary,
    title: 'Itinerary | TripDiary'
  },
  {
    // Manage expenses and track the selected trip's budget.
    path: 'expenses',
    component: Expenses,
    title: 'Expenses | TripDiary'
  },
  {
    // Manage the selected trip's packing checklist.
    path: 'packing',
    component: PackingList,
    title: 'Packing List | TripDiary'
  },
  {
    // Redirect invalid URLs back to the dashboard.
    path: '**',
    redirectTo: ''
  }
];