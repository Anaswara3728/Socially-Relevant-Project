# MealBridge

React Native Expo app connecting **Restaurants** (donors) and **NGOs** (recipients). Restaurants submit food listings; NGOs browse, claim, and view details. Uses Firebase Auth and Firestore, with React Navigation stack and Expo Go–compatible setup.

## Features

- **Restaurant**: Sign up, submit food (name, quantity, ingredients, expiry, location, **priority**), view own listings. Expiry can be a date and is stored as a Firestore Timestamp for sorting.
- **NGO**: Browse available (unclaimed) foods with **filters** (All, Urgent, High, Expiring soon), **search** by name/ingredients/location, **priority-based sort** (urgent → high → normal, then by expiry). **My collections** lists all claimed foods. Pull-to-refresh on lists.
- **Priority**: Restaurants set collection priority (Urgent / High / Normal); NGOs see badges and can filter/sort by it.
- **Auth**: Email/password via Firebase; user type (Restaurant/NGO) stored in Firestore. Users without a profile (e.g. legacy accounts) are prompted to complete profile (choose role) once.
- **Screens**: Home, Login, Signup, FoodForm, FoodList, FoodDetails, **MyCollections**, **ProfileComplete** (when needed).
- **UI**: Shared theme (warm palette, typography, spacing), reusable `Button` and `FoodCard`, icons (Ionicons), consistent cards and forms.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Configure Firebase (optional if you use the existing config)

   - Ensure `firebaseConfig.js` has your Firebase project credentials.
   - In Firebase Console: enable Email/Password sign-in and create a Firestore database.

3. Firestore indexes

   - The app uses composite indexes on the `foods` collection. Deploy with `firebase deploy --only firestore:indexes` (see `firestore.indexes.json`), or when you first run the app Firestore may log an error with a **link to create the index**—open it in a browser to create. Indexes: `claimedBy` + `createdAt`; `submittedBy` + `createdAt`; `claimedBy` + `claimedAt`.

4. Start the app

   ```bash
   npx expo start
   ```

   Then open in **Expo Go** (or Android/iOS simulator). The app entry is `App.js` with React Navigation stack (no file-based routing).

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
