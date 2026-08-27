# Banaao.pk — Multi-Tenant Construction ERP

A modern multi-tenant Construction SaaS & Udhaar Ledger ERP monorepo built using TypeScript, React, Vite, and pnpm workspaces.

## 🚀 Key Features
- **Multi-Tenancy & Data Isolation:** Strict tenant-level isolation for projects, inventory, and vendor ledgers.
- **Udhaar Ledger System:** Safe financial calculations using integer Paisa formatting.
- **Inventory Tracking:** Real-time stock management (e.g., Cement bags, Steel, Bricks).
- **Role-Based Access Control (RBAC):** OWNER and WORKER permissions for sensitive write/pay operations.
- **API Metering:** Tenant API request quota tracking.

## 🛠️ Project Structure
```text
├── apps/
│   └── web/            # React + Vite ERP Frontend
└── packages/
    └── core/           # Core domain logic, models & Vitest unit tests