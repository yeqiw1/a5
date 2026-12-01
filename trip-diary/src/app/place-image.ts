import { Injectable, signal } from '@angular/core';

interface WikiPage {
  title: string;
  index?: number;
  missing?: boolean;
  fullurl?: string;
  coordinates?: { lat: number; lon: number }[];
  thumbnail?: { source: string };
  pageprops?: { disambiguation?: string };
}

@Injectable({
  providedIn: 'root'
})
export class PlaceImage {

  imageUrl = signal('');
  sourceUrl = signal('');
  loading = signal(false);

  private requestId = 0;

  // Send a request to Wikipedia and return matching articles.
  private async search(params: Record<string, string>): Promise<WikiPage[]> {
    const query = new URLSearchParams({
      action: 'query',
      prop: 'pageimages|info|pageprops|coordinates',
      piprop: 'thumbnail',
      pithumbsize: '1280',
      pilimit: '20',
      inprop: 'url',
      redirects: '1',
      format: 'json',
      formatversion: '2',
      origin: '*',
      ...params
    });

    const response = await fetch(
      'https://en.wikipedia.org/w/api.php?' + query
    );

    if (!response.ok) {
      throw new Error('Wikipedia request failed');
    }

    const data = await response.json();

    return data.query?.pages || [];
  }

  // Check that the article represents a location and has an image.
  private isValidPlace(page: WikiPage): boolean {
    return !page.missing &&
      page.pageprops?.disambiguation === undefined &&
      !!page.thumbnail?.source &&
      !!page.coordinates?.length;
  }

  // Fetch a photo using the destination entered by the user.
  async fetchImage(place: string) {
    const currentRequest = ++this.requestId;

    this.imageUrl.set('');
    this.sourceUrl.set('');
    this.loading.set(false);

    // Remove unnecessary spaces from the destination name.
    const destination = place.trim().replace(/\s+/g, ' ');

    if (
      !destination ||
      destination === 'My next adventure'
    ) {
      return;
    }

    this.loading.set(true);

    try {
      // First, look for an exact Wikipedia article.
      const exactResults = await this.search({
        titles: destination
      });

      let selected = exactResults.find(page =>
        this.isValidPlace(page)
      );

      // Search for related geographical articles if the exact
      // destination does not have a suitable image.
      if (!selected) {
        const results = await this.search({
          generator: 'search',
          gsrsearch: destination,
          gsrnamespace: '0',
          gsrlimit: '20'
        });

        // Keep matching geographical locations with photos.
        const places = results
          .filter(page => this.isValidPlace(page))
          .filter(page =>
            page.title.toLowerCase().includes(
              destination.toLowerCase()
            )
          )
          .sort((a, b) =>
            (a.index ?? 999) - (b.index ?? 999)
          );

        selected = places[0];
      }

      // Ignore old requests if the user changes destinations.
      if (currentRequest !== this.requestId) {
        return;
      }

      // Display the photo and its original article link.
      if (selected?.thumbnail?.source) {
        this.imageUrl.set(selected.thumbnail.source);
        this.sourceUrl.set(selected.fullurl || '');
      }

    } catch (error) {
      // Keep the green background if no photo can be retrieved.
      console.warn('Destination image unavailable:', error);

    } finally {
      if (currentRequest === this.requestId) {
        this.loading.set(false);
      }
    }
  }
}