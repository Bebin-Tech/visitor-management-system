# Visitor Management System (VMS)

A production-level web application to manage visitors in organizations, apartments, or offices.

## Features
- **JWT Authentication**: Secure login for Admin, Receptionist, and Security roles.
- **Visitor CRUD**: Add, edit, and track visitors.
- **QR Code Integration**: Automated QR pass generation for each visitor.
- **Check-in/Check-out**: Track visitor status in real-time.
- **Dashboard Analytics**: Visual representation of visitor traffic.
- **PDF Reports**: Generate visitor passes and logs.

## Tech Stack
- **Frontend**: React.js, Tailwind CSS, Axios, Lucide Icons.
- **Backend**: Python Flask, Flask-SQLAlchemy, JWT-Extended.
- **Database**: MySQL.

## Installation Steps

### 1. Database Setup
1. Open MySQL Workbench or CLI.
2. Run the SQL script found in `backend/database/schema.sql`.

### 2. Backend Setup
1. Navigate to the `backend` folder.
2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Update `config/config.py` with your MySQL credentials.
5. Run the server:
   ```bash
   python app.py
   ```

### 3. Frontend Setup
1. Navigate to the `frontend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the React development server:
   ```bash
   npm start
   ```

## Default Credentials
- **Username**: admin
- **Password**: admin123
