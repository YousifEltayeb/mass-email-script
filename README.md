# Mass Email Script

A flexible email automation tool for sending personalized emails with attachments (CV, cover letters, certificates) to multiple recipients. Perfect for job applications, outreach campaigns, or any scenario requiring bulk personalized emails.

## Features

- 📧 Send personalized emails to multiple recipients
- 📎 Attach multiple files (PDFs, documents)
- ✏️ Generate personalized cover letters from Markdown templates
- 🔄 Convert Markdown to PDF on-the-fly
- 🔐 Secure credential management via environment variables
- 📊 CSV-based recipient management

## How It Works

This script uses Node.js with Puppeteer to:
1. Read recipient information from a CSV file
2. Generate personalized cover letters from a Markdown template
3. Convert the cover letters to PDF format
4. Send personalized emails with attachments via Gmail SMTP

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```env
SENDER_EMAIL=your-email@gmail.com
SENDER_PASSWORD=your-16-digit-app-password
CSV_FILE=recipients.csv
CV_PATH=cv.pdf
CERTIFICATE_PATH=certificate.pdf
COVER_LETTER_TEMPLATE=cover_letter_template.md
EMAIL_SUBJECT=Job Application - Your Name
```

#### How to Get Gmail App Password

For Gmail, you **must** use an App Password (not your regular Gmail password):

1. **Enable 2-Factor Authentication (2FA)**
   - Go to [Google Account Security](https://myaccount.google.com/security)
   - Click on "2-Step Verification"
   - Follow the prompts to enable 2FA (required for App Passwords)

2. **Generate App Password**
   - Go to [Google Account Security](https://myaccount.google.com/security)
   - Click on "2-Step Verification"
   - Scroll down to "App passwords" (at the bottom)
   - Click "App passwords"
   - Select "Mail" as the app and "Other" as the device
   - Enter a name like "Mass Email Script"
   - Click "Generate"
   - **Copy the 16-character password** (it will look like: `xxxx xxxx xxxx xxxx`)

3. **Add to .env file**
   - Paste the 16-character password (remove spaces) into your `.env` file:
   ```env
   SENDER_EMAIL=your-email@gmail.com
   SENDER_PASSWORD=xxxxxxxxxxxxxxxx
   ```

**Note:** If you don't see "App passwords" option, make sure 2FA is enabled first.

### 3. Prepare Your Files

Create your files based on the examples provided:

**Recipients CSV** (`recipients.csv`):
```csv
name,email,english_name
"Example Hospital","hr@example-hospital.com","Example Hospital"
"Sample Clinic","jobs@sample-clinic.com","Sample Clinic"
```

**Cover Letter Template** (`cover_letter_template.md`):
- Use `[Recipient Name]` as placeholder for personalization
- See `cover_letter_template.md.example` for reference

**Email Body** (`email_body.md`):
- Plain text or Markdown format
- See `email_body.md.example` for reference

**Attachments:**
- `cv.pdf` - Your CV/Resume
- `certificate.pdf` - Any certificates or additional documents

### 4. Run the Script

```bash
node send_applications.js
```

## File Structure

```
.
├── send_applications.js      # Main script
├── package.json             # Node.js dependencies
├── package-lock.json        # Dependency lock file
├── .env.example             # Environment variables template
├── .gitignore              # Git ignore file
├── recipients.csv.example   # Example recipients file
├── cover_letter_template.md.example  # Example cover letter
├── email_body.md.example    # Example email body
├── LICENSE                 # MIT License
└── README.md               # This file
```

## Customization

### Email Body
Customize the email body by:
1. Setting `EMAIL_BODY_TEMPLATE` environment variable, or
2. Modifying the default template in the script

### Cover Letter Personalization
The scripts replace `[Recipient Name]` (or custom placeholder set via `RECIPIENT_PLACEHOLDER`) with the recipient's name from the CSV file.

### Additional Attachments
Modify the scripts to add more attachments by adding entries to the `attachments` array.

## Security Best Practices

- ✅ Never commit `.env` file to version control
- ✅ Use App Passwords instead of actual Gmail passwords
- ✅ Keep your credentials secure
- ✅ Add sensitive files to `.gitignore`

## Troubleshooting

### Gmail Authentication Error
- Ensure 2FA is enabled on your Google account
- Generate a new App Password
- Check that you're using the App Password (not your regular password)

### PDF Generation Issues
- Puppeteer may need to download Chromium on first run
- Check you have sufficient disk space
- Ensure you have the required system dependencies for Puppeteer/Chromium

### CSV Parsing Issues
- Ensure CSV file is UTF-8 encoded
- Check for proper comma separation
- Verify headers match: `name,email,english_name`

## License

MIT License - see LICENSE file for details

## Contributing

Contributions, issues, and feature requests are welcome!

## Disclaimer

This tool is for legitimate use only. Always ensure you have permission to contact recipients and comply with anti-spam laws and regulations in your jurisdiction.
