
'use server';

import { Resend } from 'resend';

/**
 * @fileOverview Server Action สำหรับจัดการการส่งคำเชิญเข้า Map ผ่านอีเมล
 * โดยใช้บริการของ Resend
 */

export async function sendInviteEmail(email: string) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.error('RESEND_API_KEY is missing');
    return { 
      success: false, 
      error: 'ยังไม่ได้ตั้งค่า RESEND_API_KEY ในไฟล์ .env กรุณาตรวจสอบการตั้งค่าโปรเจกต์ครับ' 
    };
  }

  if (!email || !email.includes('@')) {
    return { success: false, error: 'รูปแบบที่อยู่อีเมลไม่ถูกต้อง' };
  }

  const resend = new Resend(apiKey);
  
  // ข้อมูลเจ้าของ Map
  const ownerEmail = 'tricharoen.cm@gmail.com';
  const mapId = 'meta-kyoto-01'; 
  
  // ลิงก์สำหรับเข้าสู่ Map
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';
  const inviteLink = `${appUrl}/metaverse?join=${mapId}&guestEmail=${encodeURIComponent(email)}`;

  try {
    const { data, error } = await resend.emails.send({
      from: `Mirror AAi <onboarding@resend.dev>`,
      to: [email],
      reply_to: ownerEmail,
      subject: `คุณได้รับคำเชิญให้ร่วมเดินในโลกเสมือนจาก ${ownerEmail}`,
      html: `
        <div style="font-family: 'Inter', -apple-system, sans-serif; padding: 40px; color: #1a1a1a; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 24px; background-color: #ffffff;">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="background: #6d28d9; width: 60px; height: 60px; border-radius: 16px; display: inline-flex; align-items: center; justify-content: center; color: white; font-size: 28px; font-weight: bold; line-height: 60px; margin: auto;">
              M
            </div>
            <h1 style="color: #6d28d9; margin-top: 20px; font-size: 24px; font-weight: 800; letter-spacing: -0.025em;">Mirror AAi Workspace</h1>
          </div>
          
          <div style="background-color: #f9fafb; padding: 30px; border-radius: 20px; border: 1px solid #f3f4f6;">
            <h2 style="font-size: 20px; color: #111827; margin-top: 0;">สวัสดีครับ,</h2>
            <p style="font-size: 16px; line-height: 1.6; color: #4b5563;">
              คุณได้รับคำเชิญจาก <strong>${ownerEmail}</strong> ให้เข้าร่วมจัดการและเดินในโลกเสมือน (Metaverse Map) ร่วมกันบนแพลตฟอร์ม <strong>Mirror AAi</strong>
            </p>
            <p style="font-size: 14px; line-height: 1.6; color: #4b5563; margin-top: 16px;">
              เมื่อกดลิงก์นี้ คุณจะเข้าร่วมในฐานะ <strong>ผู้เข้าร่วม</strong> ไม่ใช่เจ้าของ Map โดยตรง
            </p>
            <div style="text-align: center; margin: 35px 0;">
              <a href="${inviteLink}" style="background-color: #6d28d9; color: #ffffff; padding: 16px 36px; text-decoration: none; border-radius: 14px; font-weight: bold; display: inline-block; font-size: 16px; box-shadow: 0 10px 15px -3px rgba(109, 40, 217, 0.3);">
                เข้าร่วมเดินใน Map ทันที
              </a>
            </div>

            <p style="font-size: 14px; color: #6b7280; margin-bottom: 0;">
              * หากปุ่มใช้งานไม่ได้ สามารถคัดลอกลิงก์นี้ไปวางในเบราว์เซอร์: <br/>
              <span style="color: #6d28d9; word-break: break-all;">${inviteLink}</span>
            </p>
          </div>
          
          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 40px 0;" />
          
          <p style="font-size: 12px; color: #9ca3af; text-align: center; line-height: 1.5;">
            นี่เป็นอีเมลอัตโนมัติจากระบบ Mirror AAi<br/>
            © 2026 Mirror AAi Platform. All rights reserved.
          </p>
        </div>
      `,
    });

    if (error) {
      console.error('Resend API Error:', error);
      // กรณีใช้ Free Tier ของ Resend จะส่งได้แค่หาตัวเองเท่านั้น หากส่งหาผู้อื่นต้องเพิ่ม Domain หรือ Verify อีเมลก่อน
      return { 
        success: false, 
        error: error.message.includes('authorized') 
          ? 'Resend Free Tier: คุณต้องส่งคำเชิญไปยังอีเมลที่ใช้สมัคร Resend เท่านั้น หรือต้อง Verify Domain ก่อนครับ' 
          : `Resend Error: ${error.message}` 
      };
    }

    return { success: true, data };
  } catch (err: any) {
    console.error('Server Action Exception:', err);
    return { success: false, error: 'ไม่สามารถเชื่อมต่อกับบริการส่งอีเมลได้ กรุณาลองใหม่อีกครั้ง' };
  }
}
