# 🏥 Hospital Management System (HMS) - Premium React Frontend

[![React Version](https://img.shields.shields.io/badge/React-18.3-blue.svg)](https://react.dev/)
[![Routing](https://img.shields.shields.io/badge/React%20Router-v6-brightgreen.svg)](https://reactrouter.com/)
[![Styling](https://img.shields.shields.io/badge/Styling-Vanilla%20CSS-ff69b4.svg)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![Build Tool](https://img.shields.shields.io/badge/Build%20Tool-Vite-purple.svg)](https://vitejs.dev/)
[![Live App Status](https://img.shields.shields.io/badge/Frontend-Live%20&%20Deployed-success.svg)](https://hms-frontend-78ssc5dxt-kopals-projects.vercel.app/)

Welcome to the frontend portal of the **Hospital Management System (HMS)**. This modern Single Page Application (SPA) is built using **React 18** and styled entirely with **premium, high-fidelity Vanilla CSS**. 

Designed to provide an elite user experience, the interface features a deep slate dark mode theme, subtle glassmorphic elements, rich hover animations, and intuitive micro-interactions. The frontend integrates with the Spring Boot backend REST API, offering fully secure, real-time clinical workflows.

🔗 **Live Frontend App**: [https://hms-frontend-78ssc5dxt-kopals-projects.vercel.app/](https://hms-frontend-78ssc5dxt-kopals-projects.vercel.app/)  
🔗 **Live Backend API**: [https://hms-backend-1f3e.onrender.com](https://hms-backend-1f3e.onrender.com)

---

## 🎨 Interface & Visual Design System

Rather than relying on basic component libraries or template frameworks, this project's visual system was custom-engineered from the ground up:
*   **Colors**: A dark-mode palette utilizing deep slate backgrounds (`#0a0f1d`), midnight blue cards (`#131a30`), and electric blue accents (`#2563eb`) with vibrant indicator badges.
*   **Typography**: Styled using modern, high-legibility system typography with optimal sizing scales.
*   **Transitions**: Smooth `cubic-bezier` keyframe micro-animations on cards, inputs, and primary control buttons.
*   **Glassmorphism**: Backdrop blur effects and translucent borders used strategically for modals and status overlays.
*   **Responsiveness**: Hand-crafted CSS Grid and Flexbox layouts optimized to deliver identical high-end displays from mobile screens up to wide desktop monitors.

---

## 💻 Portals & Key Workflows

The application supports three distinct portals matching specific clinical roles:

### 1. 🔑 Administrator & Staff Portals
*   **Analytics Overview**: Active widgets displaying live statistics for Registered Patients, Consulting Physicians, and Revenue streams.
*   **Patient & Doctor Registries**: Clean tabular views with real-time fuzzy search and quick modals to add/update credentials.
*   **Financial Hub**: Track all outstanding patient invoices and monitor overall clinic billing cycles.

### 2. 🩺 Patient Portal
*   **Personalized Health Log**: A centralized dashboard showing active vital statistics and diagnostic histories.
*   **Consultation Scheduling**: Book virtual or physical appointments with specific doctors using filterable availability slots.
*   **Digital Prescriptions**: Clear, downloadable records of all pharmaceutical instructions, dosage guidelines, and doctor remarks.
*   **Diagnostic Lab Reports**: Instantly view laboratory test results, diagnostics values, and status updates.
*   **Smart Invoicing & Billing**: Review all bills and outstanding balances. Complete payments instantly using our green **"Pay Now"** checkout simulation with real-time state persistence.

---

## 🛠️ Technology Stack & Dependencies

*   **React 18.3**: Modern functional component architecture using React Hooks (`useState`, `useEffect`, `useContext`).
*   **React Router Dom v6**: Client-side declaritive routing for seamless portal transitions.
*   **Axios**: Highly configurable HTTP client managing token-interceptors and base-URL bindings.
*   **Lucide React**: Clean, lightweight SVG iconography.
*   **Vite**: State-of-the-art build tool and development server for instant Hot Module Replacement (HMR).

---

## 🚀 Local Development Setup

To run this React application locally, follow these simple steps:

### Prerequisites
*   **Node.js** (v18.x or higher)
*   **npm** or **yarn**

### 1. Clone & Configure Workspace
```bash
git clone https://github.com/Kopal31/hms-frontend.git
cd hms-frontend
```

### 2. Install Project Dependencies
```bash
npm install
```

### 3. Bind Backend API URL
Create a `.env` file in the root directory (or use `.env.local`) and bind your active backend API URL:
```env
VITE_API_URL=http://localhost:8080
```
*(If left empty, Axios will automatically fall back to `http://localhost:8080` for easy local development).*

### 4. Launch the Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser to view the application running live locally!

---

## 🧑‍💻 Seeded Demo Logins
Feel free to log in and explore the full project features using these seeded accounts:
*   **Administrator**: `admin@hms.com` / `root123`
*   **Medical Staff**: `staff@hms.com` / `root123`
