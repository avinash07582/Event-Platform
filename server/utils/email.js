import nodemailer from "nodemailer";

export const sendConfirmationEmail = async ({ to, name, event, registrationId, ticketCategoryName }) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  const date = new Date(event.date).toDateString();

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: "Registration confirmed: " + event.title,
    text:
      "Hi " + name + ",\n\nYou are registered for " + event.title + ".\n" +
      "Date: " + date + "\nTime: " + event.startTime + " to " + event.endTime + "\n" +
      "Venue: " + event.venue + "\nTicket: " + ticketCategoryName + "\n" +
      "Registration ID: " + registrationId,
    html:
      "<h2>Registration confirmed</h2><p>Hi " + name + ", you are registered for <b>" + event.title + "</b>.</p>" +
      "<p>Date: " + date + "<br>Time: " + event.startTime + " to " + event.endTime + "<br>Venue: " + event.venue +
      "<br>Ticket: " + ticketCategoryName + "</p><p>Your registration ID: <b>" + registrationId + "</b></p>",
  });
};