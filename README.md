# Library Management System

A complete Backoffice Application for managing a library system, built with Node.js, Express, and Vanilla frontend (Tailwind CSS).

## Features
- **CRUD Operations**: Manage Books, Authors, Members, Loans, and Categories.
- **Dashboard**: Visual statistics using Chart.js.
- **Authentication**: Simple login (admin/admin).
- **Data Persistence**: JSON file-based storage.
- **Export**: Export data to CSV.
- **Internationalization**: Support for English, French, and Arabic (UI structure ready).

## Prerequisites
- Node.js installed.

## Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   Or for development:
   ```bash
   npm run dev
   ```

## Usage
1. Open your browser at `http://localhost:3000`.
2. Login with:
   - Username: `admin`
   - Password: `admin`
3. Use the sidebar to navigate between different management sections.

## API Endpoints
- `GET /api/books` - Get all books
- `POST /api/books` - Add a book
- `PUT /api/books/:id` - Update a book
- `DELETE /api/books/:id` - Delete a book
(Same pattern for `authors`, `members`, `loans`, `categories`)

## Tech Stack
- **Backend**: Node.js, Express.js
- **Frontend**: HTML5, Tailwind CSS, JavaScript, Chart.js
- **Data**: JSON Files

## License
MIT
