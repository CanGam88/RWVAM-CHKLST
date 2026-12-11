const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { defineString } = require("firebase-functions/params");
const nodemailer = require("nodemailer");
 
// Modtagerne ligger her på serveren, så de ikke kan ændres fra appen
const RECIPIENTS = ["lasse.gamborg@rockwool.com", "hahnh@rockwool.com"];
 
const SMTP_HOST = "smtp.gmail.com";
const SMTP_PORT = 465;
const SMTP_USER = "hhnh.rockwool@gmail.com";
const SMTP_FROM = "hhnh.rockwool@gmail.com";
// Sættes automatisk af GitHub Actions ud fra hemmeligheden SMTP_PASS
const SMTP_PASS = defineString("SMTP_PASS");
 
exports.sendChecklistMail = onDocumentCreated(
  {
    document: "checklist_reports/{reportId}",
    region: "europe-west2",
  },
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const report = snap.data();
    const message = report.message || {};
 
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: true,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS.value().replace(/\s/g, ""),
      },
    });
 
    try {
      await transporter.sendMail({
        from: SMTP_FROM,
        to: RECIPIENTS,
        subject: message.subject || report.subject || `Checkliste: ${report.type} (Nr. ${report.workNr})`,
        text: message.text || report.body || "",
      });
      await snap.ref.update({ mailStatus: "sent", mailSentAt: new Date() });
    } catch (err) {
      console.error("Mail fejl:", err);
      await snap.ref.update({ mailStatus: "error", mailError: String(err) });
    }
  }
);
