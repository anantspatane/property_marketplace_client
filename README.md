# Property Management Dashboard 🏡

> **Portfolio Project** - A comprehensive property management dashboard showcasing modern web development skills and best practices.

**🌐 Live Demo:** [https://property-marketplace-anant.netlify.app/](https://property-marketplace-anant.netlify.app/)

This project is a comprehensive property management dashboard built with React, Firebase, and Google Maps. It allows users to authenticate, view property listings on an interactive map, manage their own properties, and update their profiles. The application provides a user-friendly interface for property owners and potential renters to connect and manage property-related tasks efficiently.

*Note: This application uses dummy data for demonstration purposes.*

## 📱 Application Preview

![Property Management Dashboard](./images/dashboard-preview.png)

## 🚀 Key Features

*   **User Authentication:** Secure user login and signup using Firebase authentication.
*   **Property Listings:** Display property cards with essential details.
*   **Interactive Map:** Integrate Google Maps to visualize property locations.
*   **Property Details:** Show detailed information about each property in a modal.
*   **Add New Properties:** Allow users to create new property listings with a dedicated modal.
*   **Profile Management:** Enable users to update their profile information.
*   **Real-time Updates:** Leverage Firebase for real-time data synchronization.
*   **Image Uploads:** Upload property images to Cloudinary.
*   **API Integration:** Utilizes a well-defined API service for backend communication.
*   **Type Safety:** Implemented with TypeScript for enhanced code quality and maintainability.

## 🛠️ Tech Stack

*   **Frontend:**
    *   React
    *   TypeScript
    *   Vite
    *   Tailwind CSS
    *   Lucide React (icons)
    *   @react-google-maps/api
*   **Backend:**
    *   Firebase (Authentication)
    *   Cloudinary (Image Storage)
    *   Potentially a custom backend (API interaction through `src/services/api.ts`)
*   **Build Tools:**
    *   Vite
    *   npm
*   **Other:**
    *   ESLint
    *   PostCSS
    *   autoprefixer
    *   json-server (for mock API)

## 📦 Getting Started

Follow these steps to set up the project locally:

### Prerequisites

*   Node.js (>=18)
*   npm (or yarn or pnpm)
*   Firebase project with authentication enabled
*   Cloudinary account
*   Google Maps API key

### Installation

1.  Clone the repository:

    ```bash
    git clone https://github.com/anantspatane/property_marketplace_client
    cd property_marketplace_client
    ```

2.  Install dependencies:

    ```bash
    npm install
    ```

3.  Configure Firebase:

    *   Create a `.env` file in the root directory.
    *   Add your Firebase configuration parameters to the `.env` file:

        ```
        VITE_FIREBASE_API_KEY=<your_firebase_api_key>
        VITE_FIREBASE_AUTH_DOMAIN=<your_firebase_auth_domain>
        VITE_FIREBASE_PROJECT_ID=<your_firebase_project_id>
        VITE_FIREBASE_STORAGE_BUCKET=<your_firebase_storage_bucket>
        VITE_FIREBASE_MESSAGING_SENDER_ID=<your_firebase_messaging_sender_id>
        VITE_FIREBASE_APP_ID=<your_firebase_app_id>
        VITE_MEASUREMENT_ID=<your_firebase_measurement_id>
        ```

4.  Configure Cloudinary:

    *   Add your Cloudinary configuration parameters to the `.env` file:

        ```
        VITE_CLOUDINARY_CLOUD_NAME=<your_cloudinary_cloud_name>
        VITE_CLOUDINARY_UPLOAD_PRESET=<your_cloudinary_upload_preset>
        ```

5.  Configure Google Maps API Key:

    *   Add your Google Maps API key to the `.env` file:

        ```
         VITE_GOOGLE_MAPS_API_KEY=<your_google_maps_api_key>
        ```

6.  Set API Base URL:

    *   Add your API base URL to the `.env` file:

        ```
        VITE_API_BASE_URL=<your_api_base_url>
        ```

### Running Locally

1.  Start the development server:

    ```bash
    npm run dev
    ```

2.  Open your browser and navigate to `http://localhost:5173` (or the port specified by Vite).

## 📂 Project Structure

```
property-management-dashboard/
├── src/
│   ├── components/
│   │   ├── AddPropertyModal.tsx
│   │   ├── Auth.tsx
│   │   ├── ProfileDropdown.tsx
│   │   ├── PropertyCard.tsx
│   │   ├── PropertyModal.tsx
│   │   └── ...
│   ├── services/
│   │   └── api.ts
│   ├── types/
│   │   └── index.ts
│   ├── assets/
│   │   └── logo.svg
│   ├── App.tsx
│   ├── firebase.ts
│   ├── index.css
│   └── main.tsx
├── vite.config.ts
├── package.json
├── README.md
└── ...
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1.  Fork the repository.
2.  Create a new branch for your feature or bug fix.
3.  Make your changes and commit them with descriptive messages.
4.  Push your changes to your fork.
5.  Submit a pull request.

## 📝 License

This project is licensed under the [MIT License](LICENSE).

## 📬 Contact

If you have any questions or suggestions, feel free to contact me at [anantpatane.github@gmail.com](mailto:anantpatane.github@gmail.com)

---

*This is a portfolio project created to demonstrate modern web development skills using React, TypeScript, Firebase, and Google Maps integration.*