# Turino
 
Turino is a tour booking web application built with Next.js. Visitors can browse and search tours. Signed-in users can book a tour and manage their profile, booked tours and transactions.

**Live demo:** https://final-project-turino-2lgf.vercel.app/
 
## Features
 
- Search tours by origin, destination and date range, separately or combined
- Tour details page with a 404 page for unknown tours
- “Fully Booked” badge on tours with no seats left
- Sign in with a mobile number and a one-time code (OTP)
- Automatic access token refresh
- Tour booking with passenger registration
- User dashboard: profile, my tours and transactions
- Responsive header with a mobile menu
 
## Tech Stack
 
**Frontend**
 
- Next.js 16 (App Router) and React 19
- CSS Modules
- TanStack Query and Axios
- React Hook Form and Yup
- Headless UI, zaman (Jalali date picker)
- React Hot Toast
 
**Backend**
 
- Node.js and Express
- JSON Web Tokens
- JSON file storage
- Swagger UI
 
## Getting Started
 
### Prerequisites
 
- Node.js 20.9 or later
- npm
 
### 1. Backend
 
The frontend needs the Turino travel agency API. The original API is available at [milad-azami/travel-agency-api-torino](https://github.com/milad-azami/travel-agency-api-torino).
 
```bash
git clone https://github.com/milad-azami/travel-agency-api-torino
cd travel-agency-api-torino
npm install
```
 
Create a `.env` file:
 
```env
PORT=6500
JWT_SECRET=replace_with_a_long_random_string
```
 
```bash
npm run dev
```
 
The API runs at `http://localhost:6500`, and its documentation is at `http://localhost:6500/api-docs`.
 
### 2. Frontend
 
```bash
git clone https://gitlab.chabokan.net/mohamadlotfi088/turino
cd turino
npm install
```
 
Create a `.env.local` file:
 
```env
BASE_URL_SERVER=http://localhost:6500
```
 
```bash
npm run dev
```
 
Open `http://localhost:3000`.
 
## Scripts
 
| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |
 
## Usage
 
1. Enter your mobile number in the login window.
2. Enter the one-time code. No SMS is sent in this demo: the code is printed in the backend console.
3. Complete your account information from the header menu. If you skip this, you will be asked for it while booking.
4. Choose a tour, book it, and follow it from your dashboard.
 
> **Note:** The API also returns the one-time code in its response for testing. Do not use this setup in production.
 
## Project Structure
 
```text
src/
├── app/          # Routes and API route handlers
├── components/   # Layout, modules and page templates
├── constants/    # Static data
├── providers/    # Context providers
├── services/     # HTTP client and API calls
├── ui/           # Reusable UI elements
└── utils/        # Helper functions
```
 
## Screenshots
 
### Main page
 
<img width="547" alt="Main page" src="https://github.com/user-attachments/assets/2f6a3fb3-1fbe-42d4-9f4b-14a6201de516" />
 
### Login modal
 
<img width="800" alt="Login modal" src="https://github.com/user-attachments/assets/53326590-71fb-41c5-a576-97452d9426e0" />
 
### Booking page
 
<img width="800" alt="Booking page" src="https://github.com/user-attachments/assets/91861612-6d0f-4c65-90b4-34143d273cb1" />
 
### User profile page
 
<img width="800" alt="User profile page" src="https://github.com/user-attachments/assets/bb0e927d-3e59-4610-91ac-0147b06fb9cd" />
 
