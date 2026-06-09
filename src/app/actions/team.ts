
'use server';

import { Resend } from 'resend';

/**
 * @fileOverview Server Action สำหรับจัดการการส่งคำเชิญเข้า Map ผ่านอีเมล
 * โดยใช้บริการของ Resend
 */

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendInviteEmail(email: string) {
  if (!email || !email.includes('@')) {
    return { success: false, error: 'ที่อยู่อีเมลไม่ถูกต้อง' };
  }

  // ข้อมูลเจ้าของ Map สำหรับการทดสอบ
  const ownerEmail = 'tricharoen.cm@gmail.com';
  const mapId = 'meta-kyoto-01'; 
  
  // ลิงก์สำหรับเข้าสู่ Map (ในโปรดักชั่นควรใช้ URL จริงจาก Environment Variable)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';
  const inviteLink = `${appUrl}/metaverse?join=${mapId}`;

  try {
    // หมายเหตุ: หากใช้ Resend ฟรีเทียร์ (Onboarding) 
    // ค่า 'from' จะต้องเป็น 'onboarding@resend.dev' 
    // แต่สามารถใส่ชื่อผู้ส่งเป็นชื่อเจ้าของได้
    const { data, error } = await resend.emails.send({
      from: `Mirror AAi (Owner: ${ownerEmail}) <onboarding@resend.dev>`,
      to: [email],
      subject: `คุณได้รับคำเชิญให้เข้าร่วมเดินใน Map จาก ${ownerEmail}`,
      html: `
        <div style="font-family: 'Inter', sans-serif; padding: 40px; color: #1a1a1a; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 24px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="background: #6d28d9; width: 50px; height: 50px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; color: white; font-size: 24px; font-weight: bold; line-height: 50px;">
              M
            </div>
            <h1 style="color: #6d28d9; margin-top: 15px; font-size: 24px;">Mirror AAi Workspace</h1>
          </div>
          
          <h2 style="font-size: 20px; color: #374151;">สวัสดีครับ,</h2>
          <p style="font-size: 16px; line-height: 1.6; color: #4b5563;">
            คุณได้รับคำเชิญจาก <strong>${ownerEmail}</strong> ให้เข้าร่วมจัดการและเดินในโลกเสมือน (Metaverse Map) ร่วมกันบนแพลตฟอร์ม <strong>Mirror AAi</strong>
          </p>
          
          <div style="background: #f3f4f6; padding: 20px; border-radius: 16px; margin: 30px 0; text-align: center;">
            <p style="margin: 0 0 15px 0; font-size: 14px; color: #6b7280;">คลิกปุ่มด้านล่างเพื่อเข้าสู่แผนที่:</p>
            <a href="${inviteLink}" style="background-color: #6d28d9; color: white; padding: 14px 32px; text-decoration: none; border-radius: 12px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px -1px rgba(109, 40, 217, 0.2);">
              เข้าร่วมเดินใน Map
            </a>
          </div>
          
          <p style="font-size: 14px; color: #6b7280; text-align: center;">
            หากมีปัญหาในการใช้งาน กรุณาติดต่อทีมซัพพอร์ตของเรา
          </p>
          
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
          
          <p style="font-size: 12px; color: #9ca3af; text-align: center;">
            © 2026 Mirror AAi Platform. All rights reserved.
          </p>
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
    return { success: false, error: 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์' };
  }
}
