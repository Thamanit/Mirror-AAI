
'use server';

import { Resend } from 'resend';

/**
 * @fileOverview Server Action สำหรับจัดการการส่งคำเชิญเข้า Map ผ่านอีเมล
 */

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendInviteEmail(email: string) {
  if (!email || !email.includes('@')) {
    return { success: false, error: 'ที่อยู่อีเมลไม่ถูกต้อง' };
  }

  // ในระบบจริง เราจะสร้าง Map ID และ Token สำหรับการเข้าร่วม
  const mapId = 'meta-kyoto-01'; // ตัวอย่าง ID
  const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002'}/metaverse?join=${mapId}`;

  try {
    const { data, error } = await resend.emails.send({
      from: 'Mirror AAi <onboarding@resend.dev>', // ในโปรดักชั่นต้องใช้โดเมนที่ Verify แล้ว
      to: [email],
      subject: 'คุณได้รับคำเชิญให้เข้าร่วมเดินใน Map บน Mirror AAi!',
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2 style="color: #6d28d9;">สวัสดีจาก Mirror AAi!</h2>
          <p>เพื่อนของคุณได้เชิญคุณเข้าร่วมจัดการและเดินในโลกเสมือน (Map) ร่วมกัน</p>
          <div style="margin: 30px 0;">
            <a href="${inviteLink}" style="background-color: #6d28d9; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">
              คลิกเพื่อเข้าสู่ Map
            </a>
          </div>
          <p style="font-size: 12px; color: #666;">หากคุณไม่สามารถคลิกปุ่มได้ ให้คัดลอกลิงก์นี้: ${inviteLink}</p>
        </div>
      `,
    });

    if (error) {
      console.error('Resend Error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (err: any) {
    console.error('Server Action Error:', err);
    return { success: false, error: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์' };
  }
}
