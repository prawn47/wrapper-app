import { Resend } from 'resend';
import { env } from './env';

const resend = new Resend(env.RESEND_API_KEY);

export async function sendWelcomeEmail(to: string, name?: string) {
  await resend.emails.send({
    from: env.EMAIL_FROM,
    to,
    subject: `Welcome to ${env.APP_NAME}`,
    html: `
      <h1>Welcome aboard${name ? `, ${name}` : ''}!</h1>
      <p>Thanks for joining ${env.APP_NAME}. Your workspace is ready and waiting.</p>
      <p>Sign in any time: <a href="${env.APP_URL}/auth/signin">${env.APP_URL}/auth/signin</a></p>
    `
  });
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  await resend.emails.send({
    from: env.EMAIL_FROM,
    to,
    subject: `${env.APP_NAME} password reset`,
    html: `
      <h1>Password reset</h1>
      <p>We received a request to reset your ${env.APP_NAME} password.</p>
      <p>This link will expire shortly: <a href="${resetUrl}">${resetUrl}</a></p>
      <p>If you did not request this, you can safely ignore this email.</p>
    `
  });
}

export async function sendSignUpVerificationEmail(to: string, verificationUrl: string) {
  await resend.emails.send({
    from: env.EMAIL_FROM,
    to,
    subject: `Verify your ${env.APP_NAME} email`,
    html: `
      <h1>Verify your email</h1>
      <p>Confirm your address to finish setting up ${env.APP_NAME}.</p>
      <p><a href="${verificationUrl}">Verify email</a></p>
    `
  });
}
