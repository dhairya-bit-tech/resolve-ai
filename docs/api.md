# ResolveAI REST API Specification

Base URL: `/api/v1`

## Standard Response Format
All endpoints return standard envelope structures:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

Error format:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input provided",
    "details": [
      { "field": "email", "message": "Invalid email address" }
    ]
  }
}
```

---

## 1. Authentication (`/auth`)

### `POST /auth/register`
Creates a new user account.
- **Request Body**:
  ```json
  {
    "name": "Rajesh Kumar",
    "email": "rajesh@example.com",
    "password": "Password123",
    "role": "CONSUMER"
  }
  ```
- **Response**: `201 Created` with user payload and sets HTTP-only `refreshToken` cookie.

### `POST /auth/login`
Authenticates a user and returns access token.
- **Request Body**: `{ "email": "...", "password": "..." }`
- **Response**: `200 OK` with `{ accessToken, user }` and sets HTTP-only `refreshToken` cookie.

### `POST /auth/refresh`
Rotates the refresh token and issues a new access token.
- **Cookie**: `refreshToken=<token>`
- **Response**: `200 OK` with `{ accessToken }`.

### `POST /auth/logout`
Revokes the refresh token and clears cookie.
- **Response**: `200 OK`.

### `GET /auth/me`
Returns current authenticated user profile.
- **Header**: `Authorization: Bearer <accessToken>`
- **Response**: `200 OK` with user details.

---

## 2. Complaints (`/complaints`)

### `POST /complaints`
Create a new consumer complaint.
- **Request Body**:
  ```json
  {
    "title": "Defective Washing Machine not repaired under warranty",
    "description": "Purchased on 12 Jan 2026. Drum motor stopped working on 15 Feb. Service center refuses warranty repair claiming transit damage.",
    "category": "ELECTRONICS_AND_APPLIANCES",
    "companyName": "ApplianceCorp India Pvt Ltd",
    "purchaseDate": "2026-01-12T00:00:00.000Z",
    "purchaseAmount": 34999.00,
    "productName": "Front Load 8KG Washer",
    "priority": "HIGH"
  }
  ```
- **Response**: `201 Created`

### `GET /complaints`
List user's complaints (or all complaints for administrators) with pagination, search, category, and status filters.
- **Query Params**: `page=1&limit=10&status=SUBMITTED&category=ELECTRONICS_AND_APPLIANCES&search=Washer`
- **Response**: `200 OK` with paginated list.

### `GET /complaints/:id`
Retrieve full complaint details, associated evidence documents, latest draft versions, and status history.

### `PATCH /complaints/:id`
Update complaint attributes or transition status. Status transitions record an immutable `ComplaintEvent`.

### `GET /complaints/:id/events`
Retrieve complete audit trail of status transitions for the complaint.

---

## 3. Documents (`/complaints/:id/documents` and `/documents`)

### `POST /complaints/:id/documents/upload-url`
Generate controlled upload metadata and direct upload ticket for private MinIO/S3 object storage.

### `POST /complaints/:id/documents/complete`
Confirm uploaded file, record document metadata in database, and enqueue asynchronous `document-processing` job in BullMQ.

### `GET /documents/:id/download`
Generate short-lived signed URL to securely view/download evidence file.

---

## 4. AI & Grounded Assistant (`/ai`)

### `POST /ai/complaints/:id/analyze`
Trigger Gemini structured complaint assessment: extracts relevant facts, identifies missing proof, analyzes statutory breach (Consumer Protection Act 2019), and suggests actionable next steps.

### `POST /ai/complaints/:id/generate-letter`
Synthesizes a formal legal grievance / notice letter with chronologies, merchant liabilities, and statutory clauses.

### `POST /ai/ask`
Interactive RAG query against verified legal sources with cosine similarity search and precise citations.

---

## 5. Administration (`/admin`)

- `GET /admin/analytics`: Aggregate dispute volumes, categories, and resolution metrics.
- `GET /admin/users`: User management and role assignment.
- `GET /admin/knowledge-sources`: List legal corpus sources.
- `POST /admin/knowledge-sources`: Add new official act, rule, or guideline.
- `POST /admin/knowledge-sources/:id/ingest`: Trigger vector embedding ingestion in BullMQ.
