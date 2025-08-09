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
