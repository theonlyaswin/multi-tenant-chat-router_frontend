# Multi-Tenant Chat Client (Demo)

This is the frontend interface for the Multi-Tenant Chat Router. It allows agents to view conversations and reply to customers.

**Note:** This is a demo application created for an interview context.

## Getting Started

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Start the Development Server**:
    ```bash
    npm run dev
    ```

## Usage

### Login
Since this is a demo, the system is pre-seeded with test credentials.

1.  Navigate to the login page (likely `http://localhost:5173`).
2.  Use the following credentials:
    *   **Email**: `agent1@techcorp.com`
    *   **Password**: `password123`
    *   **API Key**: `tenant-1-key`

    *Alternatively, for the support department:*
    *   **Email**: `support@techcorp.com`
    *   **Password**: `password123`
    *   **API Key**: `tenant-1-key`

### Dashboard
Once logged in, you will see a dashboard listing active conversations for your department.
*   **Left Panel**: List of conversations. Click one to view details.
*   **Right Panel**: Chat history. You can send messages as the logged-in agent.

## Technology Stack
*   React
*   Vite
*   TailwindCSS v4
*   Socket.io Client
