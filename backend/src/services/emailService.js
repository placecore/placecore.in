const axios = require('axios');

/**
 * Send an invitation email using Brevo (formerly Sendinblue) REST API.
 * 
 * @param {Object} options
 * @param {string} options.to - Recipient email address
 * @param {string} options.name - Recipient full name
 * @param {string} options.actionLink - Confirmation / password setup URL
 * @param {string} [options.role] - Account role (TPO, Sub-Admin, Student)
 * @param {number|string} [options.templateId] - Brevo template ID (optional)
 */
const sendInviteEmail = async ({ to, name, actionLink, role = 'User', templateId = null }) => {
  const apiKey = process.env.BREVO_API_KEY;

  if (!apiKey || apiKey === 'your_brevo_api_key_here') {
    console.warn("⚠️ BREVO_API_KEY is not set or using placeholder in .env. Invitation email skipped.");
    return { success: false, error: "BREVO_API_KEY not configured" };
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL || 'admin@placecore.in';
  const senderName = process.env.BREVO_SENDER_NAME || 'PlaceCore';
  const tId = templateId || process.env.BREVO_TEMPLATE_ID;

  try {
    const payload = {
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to, name: name || to }]
    };

    if (tId && !isNaN(parseInt(tId))) {
      payload.templateId = parseInt(tId);
      payload.params = {
        confirmation_url: actionLink,
        action_link: actionLink,
        link: actionLink,
        full_name: name,
        name: name,
        role: role
      };
    } else {
      payload.subject = `Welcome to PlaceCore - Set Up Your ${role} Account`;
      payload.htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7f6; margin: 0; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 40px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
            .header { text-align: center; margin-bottom: 30px; }
            .title { color: #1e293b; font-size: 24px; font-weight: 700; margin: 0; }
            .content { color: #475569; font-size: 16px; line-height: 1.6; }
            .button-container { text-align: center; margin: 35px 0; }
            .btn { background-color: #2563eb; color: #ffffff !important; padding: 14px 32px; text-decoration: none; border-radius: 12px; font-weight: 600; display: inline-block; }
            .footer { color: #94a3b8; font-size: 13px; text-align: center; margin-top: 30px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 class="title">Welcome to PlaceCore</h1>
            </div>
            <div class="content">
              <p>Hello <strong>${name}</strong>,</p>
              <p>You have been invited to join <strong>PlaceCore</strong> as a <strong>${role}</strong>.</p>
              <p>Please click the button below to set up your password and activate your account:</p>
            </div>
            <div class="button-container">
              <a href="${actionLink}" class="btn" target="_blank">Activate Account</a>
            </div>
            <div class="content">
              <p style="font-size: 13px; color: #64748b;">If the button above does not work, copy and paste this link into your browser:<br/><a href="${actionLink}">${actionLink}</a></p>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} PlaceCore. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `;
    }

    const response = await axios.post(
      'https://api.brevo.com/v3/smtp/email',
      payload,
      {
        headers: {
          'accept': 'application/json',
          'api-key': apiKey,
          'content-type': 'application/json'
        },
        timeout: 10000
      }
    );

    console.log(`✅ Brevo Invitation Email sent to ${to}. Message ID:`, response.data?.messageId);
    return { success: true, messageId: response.data?.messageId };

  } catch (error) {
    const errorMsg = error.response?.data?.message || error.message;
    console.error(`⚠️ Brevo Email Error for ${to} (non-fatal):`, errorMsg);
    return { success: false, error: errorMsg };
  }
};

module.exports = { sendInviteEmail };
