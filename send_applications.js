const fs = require("fs");
const fsp = require("fs").promises;
const path = require("path");
const nodemailer = require("nodemailer");
const csv = require("csv-parser");
const { marked } = require("marked");
const puppeteer = require("puppeteer");
require("dotenv").config();

const SENDER_EMAIL = process.env.SENDER_EMAIL;
const SENDER_PASSWORD = process.env.SENDER_PASSWORD;

const CSV_FILE = process.env.CSV_FILE || "recipients.csv";
const COVER_LETTER_TEMPLATE_FILE = process.env.COVER_LETTER_TEMPLATE || "cover_letter_template.md";
const CV_FILE = process.env.CV_FILE || "cv.pdf";
const CLASSIFICATION_FILE = process.env.CLASSIFICATION_FILE || "classification.pdf";

const EMAIL_SUBJECT = process.env.EMAIL_SUBJECT || "Job Application";

const EMAIL_BODY_TEMPLATE = process.env.EMAIL_BODY_TEMPLATE || `Dear [Name],

I hope this email finds you well. My name is [Your Name], and I am writing to express my interest in joining your organization.

Please find attached my CV and Cover Letter for your review.

I would be delighted to discuss how my background can add value to your team. Thank you for your consideration.

Best regards,
[Your Name]
[Your Location]
[Your Phone] | [Your Email]
`;

const createEmailBody = (englishName) => {
  return EMAIL_BODY_TEMPLATE.replace('[Name]', englishName);
};

async function createCoverLetterPdf(templateContent, englishName, browser) {
  const RECIPIENT_PLACEHOLDER = process.env.RECIPIENT_PLACEHOLDER || "[Recipient Name]";
  const personalizedMd = templateContent.replace(
    new RegExp(RECIPIENT_PLACEHOLDER, 'g'),
    englishName
  );

  const htmlContent = marked(personalizedMd);

  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: "networkidle0" });
  const pdfBuffer = await page.pdf({ format: "A4", printBackground: true });
  await page.close();

  return pdfBuffer;
}

async function main() {
  let browser;
  try {
    // --- 2. SETUP AND PRE-LOADING ---
    console.log("Launching browser and loading template files...");
    browser = await puppeteer.launch();
    const coverLetterTemplateContent = await fs.promises.readFile(
      COVER_LETTER_TEMPLATE_FILE,
      "utf-8",
    );
    const cvBuffer = await fs.promises.readFile(CV_FILE);
    const classificationBuffer =
      await fs.promises.readFile(CLASSIFICATION_FILE);
    console.log("Files loaded successfully.");

    // --- 3. SMTP TRANSPORTER SETUP ---
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: SENDER_EMAIL,
        pass: SENDER_PASSWORD,
      },
    });
    console.log("Successfully connected to Gmail.");

    // --- 4. PROCESSING RECIPIENTS ---
    const recipients = [];
    fs.createReadStream(CSV_FILE)
      .pipe(csv())
      .on("data", (data) => recipients.push(data))
      .on("end", async () => {
        console.log(`\nFound ${recipients.length} recipients to process.`);

        for (const row of recipients) {
          const recipientEmail = row.email;
          const recipientNameEn = row.english_name;

          if (!recipientEmail || !recipientNameEn) {
            console.log(
              `Skipping row due to missing email or English name:`,
              row,
            );
            continue;
          }

          console.log(
            `\nProcessing application for: ${recipientNameEn} (${recipientEmail})`,
          );

          try {
            // --- 5. DYNAMIC PDF GENERATION ---
            console.log("  -> Generating personalized cover letter...");
            const coverLetterPdfBuffer = await createCoverLetterPdf(
              coverLetterTemplateContent,
              recipientNameEn,
              browser,
            );

            // --- 6. EMAIL ASSEMBLY AND SENDING ---
            console.log("  -> Assembling and sending email...");
            await transporter.sendMail({
              from: SENDER_EMAIL,
              to: recipientEmail,
              subject: EMAIL_SUBJECT,
              text: createEmailBody(recipientNameEn),
              attachments: [
                {
                  filename: `Cover Letter - ${recipientNameEn}.pdf`,
                  content: coverLetterPdfBuffer,
                  contentType: "application/pdf",
                },
                {
                  filename: path.basename(CV_FILE),
                  content: cvBuffer,
                  contentType: "application/pdf",
                },
                {
                  filename: path.basename(CLASSIFICATION_FILE),
                  content: classificationBuffer,
                  contentType: "application/pdf",
                },
              ],
            });
            console.log(
              `  -> ✅ Successfully sent email to ${recipientNameEn}`,
            );
          } catch (error) {
            console.error(
              `  -> ❌ FAILED to send email to ${recipientNameEn}:`,
              error,
            );
          }
        }

        // --- 7. CLEANUP ---
        await browser.close();
        console.log("\nAll tasks completed. Browser closed.");
      });
  } catch (error) {
    console.error("A critical error occurred:", error);
    if (browser) {
      await browser.close();
    }
    process.exit(1); // Exit with an error code
  }
}

main();
