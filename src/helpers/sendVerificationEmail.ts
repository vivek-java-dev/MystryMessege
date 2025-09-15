import { resend } from "@/lib/resend";
import VerificationEmail from "../../emails/VerificationEmail";
import { ApiResponse } from "@/types/ApiResponse";

export async function sendVerificationEmail(
  email: string,
  username: string,
  verifyCode: string
): Promise<ApiResponse> {
  try {
    console.log("🔄 Attempting to send email to:", email);
    console.log(
      "🔑 API Key status:",
      process.env.RESEND_API_KEY ? "Set" : "Missing"
    );

    // Generate verification URL with username and email parameters
    // Use environment variable if available, otherwise fallback to localhost
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 
                   process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 
                   'http://localhost:3000';
    
    const verificationUrl = `${baseUrl}/verify/${encodeURIComponent(username)}?email=${encodeURIComponent(email)}`;
    
    console.log("🔗 Generated verification URL:", verificationUrl);

    const result = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: email,
      subject: `Verify your Mystry Message account - Hello ${username}!`,
      react: VerificationEmail({ username, otp: verifyCode, verificationUrl }),
    });

    console.log("✅ Email sent successfully:", result);

    return {
      success: true,
      message: "Verification mail sent successfully.",
    };
  } catch (emailError) {
    console.error("❌ Error sending verification email:", emailError);
    return {
      success: false,
      message: "Failed to send verification email. Please try again later.",
    };
  }
}
