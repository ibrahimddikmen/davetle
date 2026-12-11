/**
 * Sunucu tarafı e-posta gönderim yardımcısı (Resend REST API).
 * E-posta adresleri ve bağlantılar güvenlik gereği asla loglanmaz.
 */

export function isEmailServiceConfigured(): boolean {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  return apiKey.length > 10;
}

function getEmailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const from =
    process.env.EMAIL_FROM?.trim() || "Davetle <bildirim@davetle.tr>";
  return { apiKey, from };
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendResendEmail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<boolean> {
  if (!isEmailServiceConfigured()) {
    return false;
  }

  const { apiKey, from } = getEmailConfig();

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });

    if (!response.ok) {
      // E-posta adresi veya içerik/link loglanmaz, yalnızca durum kodu yazılır.
      console.error("[Email service error]: status", response.status);
      return false;
    }

    return true;
  } catch {
    console.error("[Email service error]: network_failure");
    return false;
  }
}

export async function sendInvitationCreatedEmail(params: {
  to: string;
  names: string;
  inviteUrl: string;
  panelUrl: string;
}): Promise<boolean> {
  const safeNames = escapeHtml(params.names);
  const safeInviteUrl = escapeHtml(params.inviteUrl);
  const safePanelUrl = escapeHtml(params.panelUrl);

  const subject = `${params.names} davetiyeniz hazır`;
  const text = [
    `Merhaba,`,
    ``,
    `${params.names} için davetiyeniz hazırlandı.`,
    ``,
    `Misafirlerinizle paylaşacağınız davetiye bağlantısı:`,
    `${params.inviteUrl}`,
    ``,
    `Gelen cevapları takip edeceğiniz yönetim paneli bağlantınız (lütfen saklayın):`,
    `${params.panelUrl}`,
    ``,
    `Sevgiler,`,
    `Davetle`,
  ].join("\n");

  const html = `
    <div style="font-family: Georgia, serif; background-color: #FCFBF7; padding: 24px; color: #231F1A;">
      <div style="max-width: 520px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E6DAC2; border-radius: 16px; padding: 28px;">
        <h1 style="margin: 0 0 12px; font-size: 22px; color: #2A1F0D;">${safeNames} davetiyeniz hazır</h1>
        <p style="margin: 0 0 20px; font-family: Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #4D3D23;">
          Davetiyeniz yayınlandı. Gelen cevapları ve toplam kişi sayısını aşağıdaki yönetim paneli bağlantınızdan takip edebilirsiniz.
        </p>
        <div style="margin: 0 0 16px;">
          <a href="${safePanelUrl}" style="display: inline-block; background-color: #9A7422; color: #FFFFFF; text-decoration: none; font-family: Arial, sans-serif; font-size: 15px; font-weight: bold; padding: 14px 22px; border-radius: 12px;">
            Yönetim Panelimi Aç
          </a>
        </div>
        <p style="margin: 0 0 8px; font-family: Arial, sans-serif; font-size: 13px; color: #6B5E4B;">
          Misafirlerinizle paylaşacağınız davetiye adresi:
        </p>
        <p style="margin: 0; font-family: Arial, sans-serif; font-size: 13px; word-break: break-all;">
          <a href="${safeInviteUrl}" style="color: #9A7422;">${safeInviteUrl}</a>
        </p>
      </div>
    </div>
  `;

  return sendResendEmail({
    to: params.to,
    subject,
    html,
    text,
  });
}

export async function sendPanelLoginEmail(params: {
  to: string;
  loginUrl: string;
}): Promise<boolean> {
  const safeLoginUrl = escapeHtml(params.loginUrl);

  const subject = "Davetiye yönetim paneli giriş bağlantınız";
  const text = [
    `Merhaba,`,
    ``,
    `Davetiye yönetim panelinize giriş yapmak için aşağıdaki bağlantıya tıklayın:`,
    `${params.loginUrl}`,
    ``,
    `Bu bağlantı tek kullanımlıktır ve 30 dakika boyunca geçerlidir.`,
    `Eğer bu isteği siz yapmadıysanız bu e-postayı görmezden gelebilirsiniz.`,
  ].join("\n");

  const html = `
    <div style="font-family: Georgia, serif; background-color: #FCFBF7; padding: 24px; color: #231F1A;">
      <div style="max-width: 520px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E6DAC2; border-radius: 16px; padding: 28px;">
        <h1 style="margin: 0 0 12px; font-size: 22px; color: #2A1F0D;">Yönetim Paneli Girişi</h1>
        <p style="margin: 0 0 20px; font-family: Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #4D3D23;">
          Davetiye yönetim panelinize erişmek için aşağıdaki düğmeye dokunun. Bu bağlantı tek kullanımlıktır ve 30 dakika geçerlidir.
        </p>
        <div style="margin: 0 0 18px;">
          <a href="${safeLoginUrl}" style="display: inline-block; background-color: #9A7422; color: #FFFFFF; text-decoration: none; font-family: Arial, sans-serif; font-size: 15px; font-weight: bold; padding: 14px 22px; border-radius: 12px;">
            Panele Giriş Yap
          </a>
        </div>
        <p style="margin: 0; font-family: Arial, sans-serif; font-size: 12px; color: #7D6E57;">
          Bu isteği siz yapmadıysanız bu e-postayı güvenle silebilirsiniz.
        </p>
      </div>
    </div>
  `;

  return sendResendEmail({
    to: params.to,
    subject,
    html,
    text,
  });
}
