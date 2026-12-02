# A5
## Authors
Names: Yeqi Wu

Emails: yeqiw1@uci.edu

Note: the README template uses the word "app" to mean the "website" OR "mobile app" you build for this project.

## Project Basics
1. What framework(s) did you use?

I used Angular to develop TripDiary, a responsive travel planning website. I used TypeScript for application logic, HTML for the page structure, and CSS for custom styling and responsive layouts. I also used Angular Router for navigation between pages, IndexedDB for persistent data storage, and Wikipedia's public API to retrieve destination images.

2. How can we run your app? Let us know any packages that need to be installed, what folder to start in, and either what file to open or what command(s) to run.

Make sure Node.js and npm are installed on your computer. Starting from the root of the project repository.
Run these commands in the terminal:
cd trip-diary
npm install
npm start

Once the development server is running, open http://localhost:4200/ in a web browser.

All the packages you need are already listed in `package.json`, so running `npm install` should be enough. You don't need any API keys or backend setup. The website needs an internet connection to load destination pictures from Wikipedia and fonts from Google Fonts. All trip information is saved locally in the browser using IndexedDB, so your data will still be there after refreshing the page.

3. How long, in hours, did it take you to complete this assignment?

Around 25 ish.

4. What online resources did you consult when completing this assignment? List specific URLs, and cite example queries given to any AI tools.

I used ChatGPT to help brainstorm project ideas, debug errors, and improve the design and functionality of my website.

Online resources and documentation relevant to my project include:
- Angular documentation: https://angular.dev/
- Angular routing: https://angular.dev/guide/routing
- IndexedDB: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- Wikipedia API: https://www.mediawiki.org/wiki/API:Main_page
- Wikipedia PageImages API: https://www.mediawiki.org/wiki/Extension:PageImages
- Google Fonts: https://fonts.google.com/
- ChatGPT: https://chatgpt.com/

Some examples queries: 
"I'm thinking of adding pictures for each places. Is there a free public API I can use to automatically retrieve a picture based on the destination name the users enter?"

"Can you give me more edge case to test on?"

"Should I do a trip planner or a pet app?"


5. What classmates or other individuals did you consult as part of this assignment? What did you discuss?

I didn't consult any of my classmates or other individuals.

## Requirements
### Overall
6. How many assignment points do you believe you completed (replace the *'s with your numbers)?

10/10
- 1/1 Styling
- 1/1 Re-used Component
- 1/1 Multiple pages
- 2/2 Interactivity
- 3/3 Advanced feature
- 2/2 Use of design/ accessibility principle (1 base + 1 bonus)
- 2/2 Overall compelling submission (1 base + 1 bonus)

### Part 1: Styling
7. In a couple of sentences, describe what **styling** you applied to your app to differentiate it from your framework's default components. Make sure to point out your colors, font, and other CSS property.

I used a sage green, cream, and white color scheme to give my website a clean and relaxing look that fits the travel theme. I used Playfair Display for headings and Inter for regular text. I also added rounded corners, soft shadows, custom button colors, hover effects, and consistent spacing throughout the website to make it look more personalized instead of using Angular's default styling.

### Part 2: Basic features
In a couple of sentences each, describe your app's ...

8. re-usable components.

I created a reusable statistics card component (StatCard) that is used on the Dashboard, Expenses, and Packing List pages. Each card uses the same layout and styling but displays different information, such as the remaining budget, number of planned activities, or packing progress. The navigation bar and footer are also shared across all pages.

9. pages.

My website has five pages: My Trips, Dashboard, Itinerary, Expenses, and Packing List. The My Trips page allows users to create and switch between different trips, while the Dashboard shows an overview of the currently selected trip. The other three pages allow users to plan activities, manage their spending, and keep track of what they need to pack.

10. interactive feature(s).

Users can create and switch between trips, add, edit, delete, and filter activities and expenses, and check off items on their packing list. The remaining budget and packing progress automatically update based on user input. Users can also change their destination to display a different background picture, and the website provides error messages when users enter invalid information, such as a negative expense amount.

### Part 3: Advanced feature
11. What advanced feature did your app implement? In **about a paragraph**, describe the feature, making sure to justify how it meaningfully impacts the user experience.

My website implements two advanced features: fetching data from a public API and saving user data using IndexedDB. I used Wikipedia's API to automatically retrieve a picture based on the destination entered by the user. This makes each trip feel more personalized and visually appealing. I also used IndexedDB to save trip settings, activities, expenses, and packing lists. Users can create multiple trips with their own separate data and switch between them without losing any information. Even if users refresh the page or close their browser, their data will still be there when they come back. I think this is especially important for a travel planning website because people usually plan their trips over several days or weeks rather than all at once.

### Part 4: Design & accessibility
12. In about a paragraph, describe the design or accessibility principle that your app demonstrates, making sure to justify both **WHY that principle mattered** to prioritize for your app specifically, and HOW that principle is demonstrated in your app's functionality.

I prioritized two design principles for my website: responsive design and user experience design. I wanted TripDiary to work well on both computers and phones because users might plan their trips on a laptop but access their itinerary or track expenses on their phone while traveling. I used CSS media queries to adjust the layout for different screen sizes, including stacking content vertically, rearranging statistics cards, and adjusting the navigation bar. I also tested the website using Chrome DevTools in mobile mode. For user experience design, I wanted the website to be easy to navigate and help users stay organized without feeling overwhelmed. I used consistent layouts, progress bars, clear error messages, and confirmation messages before deleting trips. I also added quick suggestions to the packing list to save users time. These features make travel planning more convenient and reduce the chances of users making mistakes.
