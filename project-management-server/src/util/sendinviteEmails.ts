import nodemailer from "nodemailer";

// create a nodemailer for sending the transport

const transport = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Invitation interface for the workspace
interface InviteEmailProps {
  to: string[];
  workspaceName: string;
  inviterName: string;
}

// controller function
export const sendInviteEmails = async ({
  to,
  workspaceName,
  inviterName,
}: InviteEmailProps) => {
  await transport.sendMail({
    from: `"${inviterName}"<${process.env.EMAIL_USER}>`,
    to,
    subject: `Invitation to join ${workspaceName}`,
    html: `
  <div style="font-family: Arial, sans-serif; background-color: #f4f4f6; padding: 20px;">
    <!-- Email Container -->
    <div style="max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
      
      <!-- Banner Image -->
      <div style="width: 100%; height: 150px; background-image: url('https://img.freepik.com/free-vector/flat-design-business-communication_23-2149151732.jpg'); background-size: cover; background-position: center;">
      </div>

      <!-- Email Body -->
      <div style="padding: 30px; text-align: center;">
        <h2 style="color: #1d1c1d;">You're invited to join a Workspace 🚀</h2>
        <p style="color: #616061; font-size: 1rem; line-height: 1.5;">
          <strong>${inviterName}</strong> has invited you to collaborate in the workspace:
        </p>
        <h3 style="color: #2b2a2b; margin: 15px 0;">${workspaceName}</h3>

        <!-- Call to Action Button -->
        <a href="https://yourapp.com/login" 
          style="
            display: inline-block;
            padding: 12px 25px;
            background-color: #611f69;
            color: #ffffff;
            border-radius: 6px;
            text-decoration: none;
            font-weight: bold;
            margin-top: 20px;
            font-size: 1rem;
          ">
          Accept Invitation
        </a>

        <p style="color: #888888; font-size: 0.9rem; margin-top: 20px;">
          If you did not expect this invitation, you can ignore this email.
        </p>

        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e0e0e0;" />

        <p style="color: #616061; font-size: 0.8rem;">
          This email was sent by AI Project Management Tool.<br>
          &copy; ${new Date().getFullYear()} AI Project Management Tool. All rights reserved.
        </p>
      </div>
    </div>
  </div>
`,
  });
};
