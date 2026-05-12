# Smart Task Management System

A dynamic, real-time task management web application built with Flask, PostgreSQL, WebSockets, Pandas, and Vanilla CSS with a modern glassmorphism design.

## Features

- **User Authentication:** Secure registration and login.
- **Task Management:** Create, read, update, and delete tasks.
- **Real-Time Updates:** Tasks added, updated, or deleted reflect instantly across open sessions via WebSocket (Flask-SocketIO).
- **Data Analytics:** Live summary of Total, Completed, Pending tasks, and Completion Percentage computed using Pandas.
- **Premium UI:** Responsive, aesthetically rich interface utilizing modern CSS (glassmorphism, vibrant colors, gradients, and micro-animations).

## Tech Stack

- **Backend:** Python, Flask, Flask-SQLAlchemy, Flask-Login, Flask-SocketIO
- **Database:** PostgreSQL
- **Data Science:** Pandas, NumPy
- **Frontend:** HTML, CSS (Vanilla), JavaScript, Socket.IO Client

## Setup Instructions

### 1. Requirements

- Python 3.10+
- PostgreSQL Server

### 2. Database Configuration

Create a PostgreSQL database (e.g., `task_management`) and user with access to it. Alternatively, use the raw schema provided in `schema.sql`:

```bash
psql -U postgres -d task_management -f schema.sql
```

Update the `DATABASE_URL` environment variable or edit `config.py` with your database URI:
`postgresql://username:password@localhost:5432/task_management`

### 3. Installation

Create a virtual environment and install dependencies:

```bash
python -m venv venv
# On Windows
venv\Scripts\activate
# On macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
```

### 4. Running the Application

Start the Flask development server with WebSocket support:

```bash
python app.py
```

The application will be available at `http://127.0.0.1:5000`. Wait for the `Client connected` logs to ensure Socket.IO is initialized.

## Project Structure

- `app.py`: Main application entry point and socket handlers
- `models.py`: SQLAlchemy database models
- `analytics.py`: Pandas logic for task statistics
- `routes/`: Blueprint controllers (API and Views)
- `static/`: CSS and frontend JavaScript
- `templates/`: HTML markup templates
- `schema.sql`: Raw Postgres schema for reference
