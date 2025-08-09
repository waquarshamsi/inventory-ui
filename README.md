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

To run the application in development mode, use the following command. This will start a local development server, usually on `http://localhost:3000`.

```bash
npm run dev
```

The application will automatically reload if you change any of the source files.

## Building for Production

This project is configured to be exported as a static website, which can be hosted on any static file server.

To build the application for production, run:

```bash
npm run build
```

This command will create an `out` directory in the project root, containing all the static HTML, CSS, and JavaScript files for your application.

### Serving the Static Site

After building, you can serve the contents of the `out` directory with any static file server. A simple way to do this is using the `serve` package:

1.  **Install `serve` globally (if you haven't already):**
    ```bash
    npm install -g serve
    ```

2.  **Serve the `out` directory:**
    ```bash
    serve out
    ```

Your application will be available at the local address provided by the `serve` command.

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
