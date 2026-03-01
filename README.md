# Senior Systems (Desktop)

**Senior Systems** is an offline, privacy-first desktop application built for managing senior citizen records securely. Developed with the Tauri framework and Next.js, this app combines the performance of Rust with a modern web interface, providing a fast and standalone environment that stores data locally without requiring internet access.

---

## 🚀 Key Features

- **100% Offline Capability**: Runs locally on your machine, leveraging SQLite via Tauri to store all records securely on the desktop environment.
- **Record Management**: Add, update, view, and delete detailed senior citizen profiles.
- **Powerful Search**: Filter records quickly.
- **Data Portability (CSV Integration)**:
  - **Export**: Seamlessly export records to a `.csv` file for external backups or reports.
  - **Import**: Bulk load multiple records by importing existing CSV datasets into the local database.
- **Modern & Responsive UI**: Built with Next.js, Tailwind CSS, and Lucide React icons, offering an intuitive, clean, and accessible design.

---

## 🛠️ Technology Stack

- **Frontend**: [Next.js](https://nextjs.org/) (React framework), [Tailwind CSS](https://tailwindcss.com/)
- **Desktop Framework**: [Tauri](https://v2.tauri.app/) (v2)
- **Backend Language**: [Rust](https://www.rust-lang.org/)
- **Local Database**: SQLite (via `@tauri-apps/plugin-sql`)
- **Native Integrations**: File system management & native dialogs (`@tauri-apps/plugin-fs`, `@tauri-apps/plugin-dialog`)

---

## ⚙️ Getting Started

### Prerequisites
To build and run Tauri applications, you need several system dependencies along with Node.js and Rust.
*   **Operating System Requirements**: Follow the official [Tauri Windows setup guide](https://v2.tauri.app/start/prerequisites/#windows) (requires Microsoft Visual Studio C++ Build Tools).
*   **Node.js**: (v18 or newer recommended)
*   **Rust**: Install via [rustup](https://rustup.rs/)

### Installation

1. **Navigate to the Directory**:
   Ensure you are inside the `desktop` folder.
   ```bash
   cd senior-systems/desktop
   ```

2. **Install Node.js Dependencies**:
   ```bash
   npm install
   ```

3. **Start the Development Server**:
   To run both the Next.js frontend and the Tauri Rust backend simultaneously in development mode:
   ```bash
   npm run tauri dev
   ```
   *Note: On the first run, Cargo will download and compile Rust dependencies, which may take a few minutes.*

---

## 📦 Building for Production

To create an optimized, standalone installer executable (`.msi` or `.exe` on Windows):

1. **Build the Application**:
   ```bash
   npm run tauri build
   ```
2. **Access the Installer**:
   Once the build completes, your installer will be located in the `src-tauri/target/release/bundle/` directory.

---

## 📂 Project Structure

- `src/`: Contains the Next.js React frontend code (pages, components, utilities).
- `src-tauri/`: Holds the Rust backend code, Tauri configurations, and SQLite database setup logic.
- `package.json`: NPM dependencies and run scripts.
- `tailwind.config.ts`: Core Tailwind CSS design system configuration.

---

## 🔒 Privacy & Security

As an offline-first desktop application, **all data resides solely on the hard drive of the computer running the app.** The local SQLite database is stored securely in the app's local data directory, meaning no sensitive records are transmitted over the web.
