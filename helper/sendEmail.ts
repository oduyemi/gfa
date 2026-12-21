import { transporter } from "./tansporter";

export const sendEmail = async (
  to: string,
  subject: string,
  html: string
) => {
  await transporter.sendMail({
    from: `"Support Team | Go Far Agency" <support@gofar.agency>`,
    to,
    subject,
    html,
  });
};