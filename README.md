# GSTIN Business Lookup & GST Verification Application

A security-focused GSTIN Business Lookup web application built with **Node.js**, **Express.js**, **TypeScript**, **React**, **Vite**, and **Tailwind CSS**.

The application communicates exclusively with authenticated 3rd-party GST data providers via backend proxy. It contains **no hard-coded company data, no fake company generators, and no mock fallbacks**.

---

## 🌟 Key Architecture & Security Requirements

1. **Authenticated GST Provider Architecture**:
   - Backend calls the external GST API via [`RealGstProvider`](file:///e:/projects/gst/backend/src/services/gst/realGstProvider.ts).
   - API keys, client secrets, access tokens, and credentials are stored strictly in `backend/.env` and are never exposed to React or the browser.

2. **No Fake Data / Honest Failure**:
   - Zero hard-coded/mock business records in production code.
   - If credentials are not configured or the API fails, the backend fails honestly with appropriate HTTP status codes (400, 404, 429, 500, 502, 503).

3. **Data Mode & Transparency (`GST_DATA_MODE`)**:
   - `GST_DATA_MODE=production`: Displays `"Live GST API Data"` banner.
   - `GST_DATA_MODE=sandbox`: Displays `"Sandbox/Test Environment — Data is not live GST taxpayer data."` banner.
   - Metadata bar displays `Source: GST API Provider` and `Last checked` timestamp.

4. **Format Validation vs API Registration Status**:
   - Real-time format validation displays `"GSTIN format is valid"`.
   - Registration status (Active, Cancelled, Suspended) is rendered strictly from the API response payload.

---

## 📁 Project Structure

```
gst/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── env.ts
│   │   ├── controllers/
│   │   │   └── gst.controller.ts
│   │   ├── routes/
│   │   │   └── gst.routes.ts
│   │   ├── services/
│   │   │   ├── gst/
│   │   │   │   ├── gst.provider.interface.ts
│   │   │   │   ├── realGstProvider.ts
│   │   │   │   ├── gst.mapper.ts
│   │   │   │   └── gst.service.ts
│   │   │   └── gst.service.ts
│   │   ├── validators/
│   │   │   └── gst.validator.ts
│   │   ├── utils/
│   │   │   └── response.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.tsx
│   │   │   ├── GstSearchForm.tsx
│   │   │   ├── GstResultCard.tsx
│   │   │   └── LoadingState.tsx
│   │   ├── services/
│   │   │   └── gst.service.ts
│   │   ├── types/
│   │   │   └── gst.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── .env
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

---

## 🔐 Provider API Setup (`backend/.env`)

Configure your authorized GST provider credentials in `backend/.env`:

```env
# Server Configuration
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

# GST Data Mode: 'production' or 'sandbox'
GST_DATA_MODE=production

# Authenticated GST API Provider Credentials
GST_API_BASE_URL=https://api.yourprovider.com/v1/gstin/lookup
GST_API_KEY=your_authorized_api_key
GST_CLIENT_ID=your_client_id
GST_CLIENT_SECRET=your_client_secret
GST_ACCESS_TOKEN=your_access_token
```

---

## 🚀 Running the Application

### 1. Start the Backend Server

```bash
cd backend
npm install
npm run dev
```
Running on: `http://localhost:5000`

### 2. Start the Frontend Application

Open a second terminal window:

```bash
cd frontend
npm install
npm run dev
```
Running on: `http://localhost:5173`

---

## 📡 API Contract (`POST /api/gst/lookup`)

### Request
```json
{
  "gstin": "24XXXXXXXXXXX"
}
```

### Standard Response (200 OK)
```json
{
  "success": true,
  "source": "GST API Provider",
  "mode": "production",
  "timestamp": "2026-08-13T10:25:00.000Z",
  "data": {
    "gstin": "24XXXXXXXXXXX",
    "legalName": "ACTUAL LEGAL NAME FROM API",
    "tradeName": "ACTUAL TRADE NAME FROM API",
    "registrationDate": "01/04/2020",
    "status": "Active",
    "taxpayerType": "Regular",
    "constitution": "Private Limited Company",
    "state": "Gujarat",
    "principalAddress": "Actual Registered Address From API",
    "natureOfBusiness": [
      "Wholesale Business",
      "Services Provision"
    ]
  }
}
```

### Error Responses

- **400 Bad Request**: `"Invalid GSTIN format."`
- **404 Not Found**: `"GSTIN not found in the configured GST data source."`
- **429 Rate Limit**: `"GST API request limit reached. Please try again later."`
- **500 Internal Error**: `"GST API credentials not configured on backend."`
- **502 Bad Gateway**: `"GST API authentication failed."`
- **503 Unavailable**: `"GST service is temporarily unavailable."`
