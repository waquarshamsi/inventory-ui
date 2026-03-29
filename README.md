# Personal Inventory Keeper

This is a Next.js application for managing your personal inventory.

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

You need to have Node.js and npm (or yarn) installed on your machine. You can download Node.js from [https://nodejs.org/](https://nodejs.org/).

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <your-repository-url>
    cd <repository-directory>
    ```

2.  **Install dependencies:**
    Using npm:
    ```bash
    npm install
    ```
    Or using yarn:
    ```bash
    yarn install
    ```

## Development

To run the application in development mode, use the following command. This will start a local development server on `http://localhost:9002`.

```bash
npm run dev
```

The application will automatically reload if you change any of the source files.

### Environment Variables

Create a `.env.local` file in the `ui` directory with the following variables so that the UI can talk to the backend and Casdoor:

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8082/api/v1
NEXT_PUBLIC_OIDC_ISSUER=https://auth.waquarshamsi.com
NEXT_PUBLIC_OIDC_DISCOVERY_URL=https://auth.waquarshamsi.com/.well-known/inventory-ui/openid-configuration
NEXT_PUBLIC_OIDC_CLIENT_ID=inventory-ui
NEXT_PUBLIC_OIDC_REDIRECT_URI=https://inventory.waquarshamsi.com/auth/callback
NEXT_PUBLIC_OIDC_POST_LOGOUT_REDIRECT_URI=https://inventory.waquarshamsi.com/
NEXT_PUBLIC_OIDC_ACCOUNT_URL=https://auth.waquarshamsi.com/account
```

- `NEXT_PUBLIC_API_BASE_URL` should point to the backend gateway (the Docker Compose setup exposes it on port `8082`).
- `NEXT_PUBLIC_OIDC_ISSUER` should match the issuer configured in Casdoor.
- `NEXT_PUBLIC_OIDC_DISCOVERY_URL` should point to the Casdoor discovery document for the UI client.
- `NEXT_PUBLIC_OIDC_CLIENT_ID` should match the Casdoor client configured for the UI.
- `NEXT_PUBLIC_OIDC_REDIRECT_URI` must match the exact callback URL registered in Casdoor.
- `NEXT_PUBLIC_OIDC_POST_LOGOUT_REDIRECT_URI` controls where users land after logging out.
- `NEXT_PUBLIC_OIDC_ACCOUNT_URL` is optional, but it lets the settings page link directly to the Casdoor account console.

## Building for Production

The app now runs as a Next.js server build so that OIDC authentication, protected routes, and dynamic inventory pages work correctly.

To build the application for production, run:

```bash
npm run build
```

This command will create the standard Next.js production output (including the standalone server bundle configured in `next.config.ts`).

### Running the Production Build

After building, start the Next.js server with:

```bash
npm run start
```

## Authentication Flow

The UI now relies on Casdoor (OIDC) for authentication. When the `AuthProvider` detects an unauthenticated session it redirects users to the Casdoor login page. Successful authentication stores access tokens in browser session storage and the UI attaches that token to every request it makes to the backend.

## Notes

- The deployment uses two separate OIDC clients: one public client for the browser UI, and one confidential client for the backend.
- The UI client is public because browser apps cannot safely store a client secret. It relies on PKCE (Proof Key for Code Exchange), which adds a per-login one-time verifier to prevent intercepted auth codes from being reused.
- The backend client is confidential because it runs server-side and can securely store a secret, enabling stronger trust for server-to-server interactions when needed.

## Backend Integration

- All inventory data is fetched from the backend API exposed at `/api/v1`.
- Creating, editing, and deleting inventory items now call the real REST endpoints rather than manipulating mock data.
- The dashboard recalculates insights from live data and the charts automatically update as inventory changes.
- Sharing access is persisted through the backend and the `/shared` page now lists items other users have shared with the signed-in account.

## Future Features

Here are some of the features planned for future releases:

- **Smart Reorder Alerts with AI:** Predict when a product will run low based on historical usage patterns and automatically remind or suggest reorder dates.
- **Voice-Activated Inventory Management:** Integrate with voice assistants (Google Assistant, Alexa) to add, remove, or query inventory items hands-free.
- **Image Recognition for Item Auto-Tagging:** Upload a photo and use AI-based image recognition to automatically categorize and tag inventory items while adding an item.
- **Environmental Impact Insights:** Provide carbon footprint or sustainability scores for products and suggest greener alternatives.
- **Gamification & Achievements:** Reward users with badges or points for regular inventory updates, decluttering, or sustainable management.
- **Auto-Import from E-commerce Receipts:** Automatically parse emails or upload digital receipts to add new items to inventory without manual entry.
- **Inventory History & Audit Trail:** Maintain a detailed log of all changes, including who changed what and when — great for accountability.
- **Advanced Search with Natural Language Queries:** Search your inventory using natural language like “Show me all blue items bought last month” or “Find expired products.”
- **Inventory Valuation with Depreciation Tracking:** Automatically calculate the current value of items factoring in depreciation over time (useful for electronics or vehicles).
- **Bulk Import/Export with Templates:** Support CSV/Excel import-export with customizable templates for easier mass data handling.
- **Offline Mode with Sync:** Work offline and sync changes once you’re back online — great for warehouses or locations with poor connectivity.
- **Integration with Calendar & To-Do Apps:** Sync maintenance schedules, reorder reminders, or expiration dates with Google Calendar or task managers like Todoist.
- **Customizable Inventory Dashboards:** Drag-and-drop widgets to create personalized dashboards showing stats, charts, or alerts relevant to your needs.
- **AI-Powered Inventory Insights & Reports:** Generate smart insights like “Top 5 most used items” or “Items unused for over 6 months” with actionable recommendations.
- **Support for Multiple Measurement Units & Conversions:** Handle quantities in different units (kg, liters, pieces) and convert seamlessly.
