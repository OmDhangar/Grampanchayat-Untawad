# Gram Panchayat Website - Complete Project Documentation
This repository contains the complete code for a Gram Panchayat website, developed using HTML, CSS, JavaScript, and PHP. The website is designed to provide information about the Gram Panchayat, its services, and contact details.

## Project Overview

The Gram Panchayat Website is a comprehensive digital platform for managing certificate applications (Birth, Death, and Marriage certificates) in rural areas. The system provides both user-facing application submission and admin-facing approval workflows.

### Key Features
- **Multi-language Support**: English and Marathi
- **Certificate Types**: Birth, Death, and Marriage certificates
- **File Management**: AWS S3 integration for secure file storage
- **Admin Dashboard**: Application review and approval system
- **Payment Integration**: Payment status tracking
- **Email Notifications**: Automated email alerts
- **Real-time Status Updates**: Application status tracking

---

## Architecture

### Tech Stack
- **Backend**: Node.js, Express.js, MongoDB (Mongoose)
- **Frontend**: React.js, TypeScript, Tailwind CSS, Vite
- **File Storage**: AWS S3
- **Authentication**: JWT (Access + Refresh tokens)
- **Email Service**: Nodemailer
- **Payment**: Integration ready (structure in place)

## Deployment Considerations

### Environment Variables
```bash
# Database
MONGODB_URI=mongodb://localhost:27017/grampanchayat

# JWT Secrets
ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret

# AWS S3
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=ap-south-1
S3_BUCKET_NAME=your_bucket_name

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email
SMTP_PASS=your_password

# Server
PORT=8000
NODE_ENV=development
```

### Production Checklist
- [ ] Environment variables configured
- [ ] Database connection secured
- [ ] SSL certificate installed
- [ ] Error logging configured
- [ ] Performance monitoring set up
- [ ] Backup strategy implemented
- [ ] Security headers configured
- [ ] Rate limiting enabled

---

This documentation provides a comprehensive overview of the Gram Panchayat Website project, covering all major functionalities, data flows, and technical implementations. The system is designed to be scalable, secure, and user-friendly while maintaining cost efficiency through on-demand file URL generation. For any further questions or contributions, please refer to the repository's issue tracker or contact the project maintainers.