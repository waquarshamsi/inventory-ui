# **App Name**: Personal Inventory Keeper

## Core Features:

- Item Addition: Enable users to add items to their personal inventory, including details such as name, description, quantity, price, category, purchase date, expiry date, purchase amount, warranty details, geolocation, owner information, gift status, and current status.
- Item Detail View: Allow users to view detailed information for each item in their inventory, with an option to edit the details.
- Item Update: Allow users to update item details, and re-upload images, etc
- Inventory Listing: Provide a listing view of all inventory items, with options for sorting and filtering based on various attributes, grid view and list of items
- Image Upload: Allow users to upload an image of the bill or the item itself, linking it to the inventory record. The image will be stored locally.
- Tagging System: Enable tagging of inventory items for better organization and searchability.
- Status Tracking: Implement status tracking for each item, allowing users to mark items as discarded, sold, donated, or out-of-order.
- Smart Expiry and Replenishment Notifications: Based on current and historical inventory levels, predict when certain items may expire or need replenishment.
- Real-time Notifications: Display toast notifications whenever receive any SSE or WebSocket message.
- Login/Signup: Login/signup page with hardcoded username/password, dummy forgot password functionality, logout button, and should use cookies sessions etc
- Item Search: Should allow to search items
- Data Analytics: Should allow to view data analytics as well based on current inventory with charts and stuffs for analysing trends and all
- Accessibility: Should have accessibility stuffs
- Internationalization: Should have internationalization support

## Style Guidelines:

- A calming light-blue (#A7D1AB) to represent order, and instill trust and reliability for personal record-keeping. DO NOT SUGGEST TEAL, unless the user explicitly requests it.
- A very light warm grey (#F0F0F0), nearly white, to keep the interface clean and focus the attention on data.
- A soft green (#90EE90) to highlight actions related to addition of items.
- Font pairing: 'Inter' (sans-serif) for body and headlines; a clean and modern sans-serif for readability and clarity.
- Use minimalist icons from a consistent set (e.g., Font Awesome) to represent categories and actions, ensuring visual clarity.
- Use a grid-based layout to maintain order and responsiveness across different screen sizes, with clear sections for item details and actions.