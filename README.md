# URBAN-NOVA AI: Global Infrastructure Security Protocol

## Overview

URBAN-NOVA AI serves as the centralized Security and Identity Layer for the Integrated CityOS Network. This platform implements a high-fidelity, role-based authentication gateway designed to secure critical urban infrastructure management modules, surveillance nodes, and civic resource networks.

The system acts as an encrypted entry point, ensuring that only authorized personnel can access specific operational dashboards based on their verified organizational roles.

## Architectural Objectives

1.  **Identity Orchestration**: Integration with Firebase Authentication to provide enterprise-grade Single Sign-On (SSO) capabilities via Google Identity Services.
2.  **Granular Authorization**: A robust Role-Based Access Control (RBAC) model that interacts with a high-performance TiDB Cloud instance for persistent role storage.
3.  **Security Isolation**: Implementation of Next.js Server Actions to ensure that database credentials and private business logic are executed exclusively in a secure server environment, preventing exposure to the client-side bundle.
4.  **Premium Interface Design**: A sophisticated user experience built with Next.js 15, Tailwind CSS v4, and Framer Motion, adhering to high-end professional aesthetic standards.

## Technical Stack

The platform is engineered using a modern, scalable technology stack:

-   **Frontend Framework**: Next.js 15 (App Router Architecture)
-   **Styling Engine**: Tailwind CSS v4 (PostCSS integrated)
-   **Animation Library**: Framer Motion
-   **Authentication Provider**: Firebase Authentication (Google SSO)
-   **Database**: TiDB Cloud (Distributed MySQL-compatible architecture)
-   **Iconography**: Lucide React
-   **Deployment**: Vercel (Edge Runtime compatible)

## Role Hierarchy and Permissions

The system manages three primary access levels:

-   **Superadmin**: Granted full system override capabilities, security protocol management, and cross-departmental auditing.
-   **Supervisor**: Authorized for regional monitoring, department-level approvals, and personnel oversight within specific infrastructure sectors.
-   **Worker**: Standard operational access for day-to-day task execution and localized asset reporting.

## System Architecture and Flow

The following diagram illustrates the secure handshake and redirection logic within the URBAN-NOVA AI gateway.

```mermaid
graph TD
    User([User Entry]) --> Landing[Landing Page / Gateway Interface]
    Landing --> Trigger[Initiate Google SSO via Firebase]
    
    subgraph "Authentication Layer (Firebase)"
        Trigger --> AuthGate{Google Auth Successful?}
        AuthGate -- No --> Error[Auth Error / Retry]
        AuthGate -- Yes --> Token[Generate JWT / Auth State Change]
    end

    subgraph "Authorization Layer (TiDB Cloud)"
        Token --> Query[verifyRole: Query admin_roles Table]
        Query --> RoleCheck{Role Found in Database?}
        
        RoleCheck -- Admin/Supervisor --> AdminPath[isAdmin = true]
        RoleCheck -- Public --> PublicPath[isAdmin = false]
    end

    subgraph "Routing Strategy (Next.js)"
        AdminPath --> RedirectAdmin[Redirect to Urban Response Platform]
        PublicPath --> RedirectPublic[Redirect to Urban Guard Platform]
        
        RedirectAdmin --- Target1[urbanresponse-ai.vercel.app]
        RedirectPublic --- Target2[urbanguard-ai.vercel.app]
    end

    style User fill:#f9f9f9,stroke:#333
    style Target1 fill:#e1f5fe,stroke:#01579b
    style Target2 fill:#fff3e0,stroke:#6366f1
    style Landing fill:#fff,stroke:#333
```

### Flow Description

1.  **User Initiation**: The user accesses the gateway and triggers the authentication process using Google SSO.
2.  **Identity Verification**: Firebase Authentication handles the secure token exchange and returns the user's identity.
3.  **Strategic Authorization**: The `verifyRole` server action performs a secure lookup in the TiDB Cloud database to determine the user's specific access tier.
4.  **Intelligent Redirection**: Based on the `isAdmin` boolean returned by the database lookup, users are routed to either the high-level management console (Urban Response) or the operational field module (Urban Guard).

## Database Integration

The platform utilizes a TiDB Cloud database for high-availability role management. The core schema focuses on the `admin_roles` table:

| Column | Type | Description |
| :--- | :--- | :--- |
| email | VARCHAR(255) | Unique identifier for the authenticated user |
| role | ENUM | Assigned permission level (Superadmin, Supervisor, Worker) |
| updated_at | TIMESTAMP | Last modification record for audit compliance |

## Installation and Configuration

Follow these steps to initialize the development environment:

### Prerequisites

-   Node.js 18.x or higher
-   npm 10.x or higher
-   A registered Firebase Project
-   A TiDB Cloud Cluster (or local MySQL instance)

### Setup Procedure

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/shagyeeen/Urban-Nova.git
    cd urban-nova-ai
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Environment Configuration**
    Create a `.env.local` file in the root directory and populate it with the following security credentials:

    ```env
    # TiDB Connection Parameters
    TIDB_HOST=your_tidb_host
    TIDB_PORT=4000
    TIDB_USER=your_username
    TIDB_PASSWORD=your_password
    TIDB_DATABASE=urban_nova
    TIDB_SSL_CA=your_ca_certificate_contents

    # Firebase Client Configuration
    NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
    NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
    ```

4.  **Execute Development Server**
    ```bash
    npm run dev
    ```
    The application will be accessible at `http://localhost:3000`.

## Strategic Roadmap

The integration of URBAN-NOVA AI is divided into several planned phases:

-   **Phase 1: Secure RBAC Core (Complete)**: Deployment of the identity provider and role verification gateway.
-   **Phase 2: Incident Response Integration**: Connecting the "Urban Response" module for real-time crisis management.
-   **Phase 3: Asset & Fleet Management**: Integrating "Urban Guard" modules for physical security and vehicle tracking.
-   **Phase 4: Unified AI Insights**: Deployment of a cross-network data visualization dashboard for city-wide analytics.
