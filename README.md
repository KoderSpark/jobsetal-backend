# jobs et al Backend

A Node.js/Express backend for a job portal application with MongoDB Atlas.

## Features

- User authentication and authorization (JWT)
- Role-based access control (Admin, Recruiter, Candidate)
- Job posting and management
- Job applications
- File upload for resumes
- Admin panel for user and job management

## Tech Stack

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT for authentication
- Multer for file uploads
- bcryptjs for password hashing

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory with the following variables:
   ```
   PORT=5000
   MONGO_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_jwt_secret_key
   NODE_ENV=development
   ```

4. Seed the admin user:
   ```bash
   node scripts/seedAdmin.js
   ```

5. Start the server:
   ```bash
   npm start
   # or for development
   npm run dev
   ```

## API Endpoints

### Authentication (Users)
- `POST /api/auth/register` - Register a new user (candidate/recruiter)
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Admin Authentication
- `POST /api/admin/register` - Register a new admin (requires existing admin auth)
- `POST /api/admin/login` - Login admin
- `GET /api/admin/me` - Get current admin
- `PUT /api/admin/profile` - Update admin profile

### Jobs
- `GET /api/jobs` - Get all jobs (public)
- `GET /api/jobs/:id` - Get single job
- `POST /api/jobs` - Create job (recruiter/admin)
- `PUT /api/jobs/:id` - Update job (owner/admin)
- `DELETE /api/jobs/:id` - Delete job (owner/admin)
- `GET /api/jobs/my` - Get my jobs (recruiter/admin)

### Applications
- `POST /api/applications` - Apply for job (candidate)
- `GET /api/applications/my` - Get my applications (candidate)
- `GET /api/applications/recruiter` - Get applications for my jobs (recruiter/admin)
- `GET /api/applications` - Get all applications (admin)
- `PUT /api/applications/:id` - Update application status (recruiter/admin)

### Admin Management
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id/approve` - Approve/reject recruiter
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/jobs` - Get all jobs
- `DELETE /api/admin/jobs/:id` - Delete job
- `GET /api/admin/applications` - Get all applications

## User Roles

### Admin (Separate Model)
- Separate Admin model and authentication
- Email: `admin@jobsetal.com`
- Password: `admin123`
- Can create new admins, manage users, jobs, and applications

### Recruiter
- Must be approved by admin before accessing dashboard
- Can post and manage their own jobs
- Can view applications for their jobs

### Candidate
- Can browse jobs and apply
- Can view their applications and profile

## File Upload

Resumes are uploaded to the `uploads/` directory and served statically.

## Environment Variables

- `PORT`: Server port (default: 5000)
- `MONGO_URI`: MongoDB Atlas connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `NODE_ENV`: Environment (development/production)

## Folder Structure

- `config/` - Database configuration
- `controllers/` - Route handlers
- `middlewares/` - Custom middlewares (auth, role, upload, error)
- `models/` - Mongoose schemas
- `routes/` - API routes
- `scripts/` - Utility scripts (e.g., seed admin)
- `uploads/` - Uploaded files (resumes)