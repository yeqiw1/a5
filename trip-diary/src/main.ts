import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { App } from './app/app';
import { routes } from './app/app.routes';

// Start the Angular application with the configured page routes.
bootstrapApplication(App, {
  providers: [
    provideRouter(routes)
  ]
}).catch(error => {
  // Log any errors that occur during application startup.
  console.error(error);
});