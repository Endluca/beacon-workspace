import nodemailer from 'nodemailer'

// 创建邮件传输器
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '465'),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

// 验证邮件配置
export const verifyEmailConfig = async () => {
  try {
    await transporter.verify()
    console.log('邮件服务器连接成功')
    return true
  } catch (error) {
    console.error('邮件服务器连接失败:', error)
    return false
  }
}

// 发送验证码邮件
export const sendVerificationEmail = async (email: string, code: string) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: '信标MVP - 邮箱验证码',
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #333; margin-bottom: 10px;">信标MVP</h1>
            <p style="color: #666; font-size: 16px;">邮箱验证码</p>
          </div>
          
          <div style="background-color: #f8f9fa; padding: 30px; border-radius: 8px; text-align: center;">
            <h2 style="color: #333; margin-bottom: 20px;">您的验证码</h2>
            <div style="background-color: #007bff; color: white; font-size: 32px; font-weight: bold; padding: 15px 30px; border-radius: 6px; display: inline-block; letter-spacing: 5px;">
              ${code}
            </div>
            <p style="color: #666; margin-top: 20px; font-size: 14px;">
              验证码有效期为5分钟，请及时使用
            </p>
          </div>
          
          <div style="margin-top: 30px; text-align: center; color: #999; font-size: 12px;">
            <p>如果您没有请求此验证码，请忽略此邮件</p>
            <p>此邮件由系统自动发送，请勿回复</p>
          </div>
        </div>
      `,
    }

    const result = await transporter.sendMail(mailOptions)
    console.log('验证码邮件发送成功:', result.messageId)
    return { success: true, messageId: result.messageId }
  } catch (error) {
    console.error('验证码邮件发送失败:', error)
    return { success: false, error: error instanceof Error ? error.message : '发送失败' }
  }
}

// 生成6位数字验证码
export const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString()
}