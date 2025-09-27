# Web-Based Attendance System

## Overview
This is a simple web-based attendance system that allows teachers to track student attendance using checkboxes. The system is accessible via the internet and provides separate interfaces for teachers and students.

## Features
- User authentication (login/register)
- Role-based access (teacher/student)
- Create attendance sessions by class and date
- Mark students as present or absent using checkboxes
- View attendance records and history
- Responsive design for mobile and desktop

## How to Use

### Local Setup
1. Download all files to a directory on your computer
2. Open the `index.html` file in a web browser

### Deployment Options
To make this system accessible via the internet, you can deploy it using one of these methods:

1. **GitHub Pages** (Free)
   - Create a GitHub repository
   - Upload all files to the repository
   - Enable GitHub Pages in the repository settings

2. **Netlify** (Free)
   - Sign up for a Netlify account
   - Drag and drop the project folder to Netlify's upload area
   - Netlify will automatically deploy your site

3. **Vercel** (Free)
   - Sign up for a Vercel account
   - Connect your GitHub repository or upload files directly
   - Vercel will deploy your site

## Usage Instructions

### For Teachers
1. Register a new account with the "Teacher" role
2. Login with your credentials
3. Enter a class name and select a date
4. Click "Create Session"
5. Mark students as present or absent using the checkboxes
6. Click "Save Attendance"
7. View attendance records at the bottom of the page

### For Students
1. Register a new account with the "Student" role
2. Login with your credentials
3. View your attendance status for today
4. Check your attendance history

## Technical Details
- Built with vanilla HTML, CSS, and JavaScript
- Uses localStorage for data persistence (in a production environment, this would be replaced with a proper database)
- Responsive design works on mobile and desktop devices

## Future Improvements
- Add server-side storage with a proper database
- Implement email notifications
- Add export functionality for attendance reports
- Enhance security with proper authentication

## Note
This is a demonstration project. For production use, it should be enhanced with proper server-side authentication and database storage.