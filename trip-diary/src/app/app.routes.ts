import { Routes } from '@angular/router';
import {
  Dashboard,
  Itinerary,
  Expenses,
  PackingList
} from './pages';

// Define the navigation routes for each page.
export const routes: Routes = [
  {
    // Display the dashboard when the website first opens.
    path: '',
    component: Dashboard,
    title: 'Dashboard | TripDiary'
  },
  {
    path: 'itinerary',
    component: Itinerary,
    title: 'Itinerary | TripDiary'
  },
  {
    path: 'expenses',
    component: Expenses,
    title: 'Expenses | TripDiary'
  },
  {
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