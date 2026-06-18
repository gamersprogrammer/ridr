# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).


# Soars Auto Global Platform

> A comprehensive automotive dealership website and business management platform built for Soars Auto Company Limited.

## Overview
The Soars Auto Global Platform is a modern, responsive web application designed to handle both customer-facing operations and internal business management. It serves as a digital showroom for cars, heavy equipment, and spare parts, while also providing robust portals for customer requests, service bookings, and administrative inventory management.

## Core Features

### Public Website
* **Digital Showroom:** Browse available cars, heavy machinery, and spare parts with advanced filtering.
* **Service Booking:** Integrated forms for scheduling vehicle maintenance and repairs.
* **Customization Requests:** "Build Your Car" and "Modify My Car" ticketing systems.
* **Lead Generation:** Quote requests and direct WhatsApp/Email integration.

### Customer Portal
* **Dashboard:** Track service bookings, purchase requests, and modification tickets.
* **Saved Items:** Bookmark vehicles and equipment for future review.
* **Document Management:** Access quotes, invoices, and service histories.

### Admin Dashboard (Business Management)
* **Inventory Control:** Manage listings for vehicles, equipment, and parts.
* **CRM & Ticketing:** Track customer inquiries, build requests, and support tickets.
* **Financial Tracking:** Monitor sales, operational costs, and estimated profits.
* **Content Management (CMS):** Update blog posts, project galleries, and homepage content.

## Tech Stack

**Frontend Ecosystem**
* **Framework:** [React 18](https://react.dev/)
* **Build Tool:** [Vite](https://vitejs.dev/)
* **Language:** [TypeScript](https://www.typescriptlang.org/)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)
* **UI Components:** [shadcn/ui](https://ui.shadcn.com/) + Radix UI
* **Routing:** [React Router v6](https://reactrouter.com/)
* **State Management:** [Zustand](https://zustand-demo.pmnd.rs/)
* **Data Fetching:** Axios + TanStack Query *(Planned)*

**Backend & Infrastructure (Planned)**
* **Authentication:** Firebase Auth
* **Database:** Firebase Firestore
* **Storage:** Firebase Storage
* **Hosting:** Vercel / Firebase Hosting

## Project Structure

```text
src/
├── assets/                 # Images, logos, global CSS
├── components/             # Reusable UI pieces
│   ├── ui/                 # shadcn components (auto-generated)
│   ├── common/             # Shared elements (Navbar, Footer, Sidebar)
│   └── forms/              # Reusable form components
│
├── layouts/                # Structural wrappers for different portals
│   ├── PublicLayout.tsx    # Standard layout (Main Navbar + Footer)
│   ├── AuthLayout.tsx      # Minimal layout (Logo + centered form)
│   ├── CustomerLayout.tsx  # Customer portal (Sidebar + Header)
│   └── AdminLayout.tsx     # Admin dashboard (Admin Sidebar + Header)
│
├── pages/                  # Application screens
│   ├── public/             # Front-facing marketing & showroom pages
│   ├── auth/               # Login and Registration
│   ├── customer/           # Authenticated user dashboard pages
│   └── admin/              # Business management and CMS pages
│
├── routes/                 # Routing configuration (React Router)
│   ├── AppRouter.tsx       # Main route definitions
│   └── ProtectedRoute.tsx  # Authentication and role guards
│
├── services/               # API and Database calls
├── store/                  # Zustand global state slices
├── App.tsx                 # Root component
└── main.tsx                # React DOM render entry point
```
## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Local Development

Follow these steps to start the local development server on your machine.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed.

### Quick Start

1. **Navigate to the project folder:**
```bash
   cd vite-project
```
2. **Install all required dependencies:**
(You only need to do this the first time, or if new packages are added)
```npm install
```
3.**Start the development server:**
```npm run dev
   yarn dev
```
4. **View the live application:**
```Once the server starts, open your web browser and go to the link provided in your terminal (usually http://localhost:5173)
```
