"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const twilio_1 = __importDefault(require("twilio"));
const nodemailer_1 = __importDefault(require("nodemailer"));
class NotificationService {
    /**
     * Send OTP via SMS and/or WhatsApp
     */
    static sendSMS(phone, otp) {
        return __awaiter(this, void 0, void 0, function* () {
            const sid = process.env.TWILIO_ACCOUNT_SID;
            const token = process.env.TWILIO_AUTH_TOKEN;
            const twilioPhone = process.env.TWILIO_PHONE_NUMBER;
            const message = `Your Addy Hotel login verification code is: ${otp}. It is valid for 10 minutes.`;
            // If Twilio credentials are configured with live SID
            if (sid && sid !== 'mock_sid' && token && token !== 'mock_token' && twilioPhone) {
                try {
                    const client = (0, twilio_1.default)(sid, token);
                    // Send SMS
                    yield client.messages.create({
                        body: message,
                        from: twilioPhone,
                        to: phone
                    });
                    // Attempt WhatsApp
                    try {
                        yield client.messages.create({
                            body: message,
                            from: `whatsapp:${twilioPhone}`,
                            to: `whatsapp:${phone}`
                        });
                    }
                    catch (waErr) {
                        // WhatsApp sandbox might not be active, SMS was already sent
                        console.log(`[WhatsApp notice] Could not deliver to whatsapp:${phone}:`, waErr.message);
                    }
                    console.log(`📱 [REAL SMS DELIVERED via Twilio] To: ${phone} | Code: ${otp}`);
                    return true;
                }
                catch (error) {
                    console.error("❌ Failed to send SMS via Twilio:", error);
                    throw error;
                }
            }
            else {
                // Development fallback log
                console.log(`\n==================================================`);
                console.log(`📱 [SMS/PHONE OTP DISPATCHED]`);
                console.log(`To Mobile: ${phone}`);
                console.log(`Verification Code: ${otp}`);
                console.log(`(Configure TWILIO_ACCOUNT_SID in backend/.env for real cellular SMS)`);
                console.log(`==================================================\n`);
                return true;
            }
        });
    }
    /**
     * Send OTP via Email (Nodemailer)
     */
    static sendEmail(email, otp) {
        return __awaiter(this, void 0, void 0, function* () {
            const smtpHost = process.env.SMTP_HOST;
            const smtpPort = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
            const smtpUser = process.env.SMTP_USER;
            const smtpPass = process.env.SMTP_PASS;
            // If SMTP credentials (such as Gmail app password, SendGrid, Resend) are supplied in backend/.env
            if (smtpUser && smtpPass) {
                try {
                    const transporter = nodemailer_1.default.createTransport({
                        host: smtpHost || "smtp.gmail.com",
                        port: smtpPort,
                        secure: smtpPort === 465,
                        auth: {
                            user: smtpUser,
                            pass: smtpPass
                        }
                    });
                    yield transporter.sendMail({
                        from: `"Addy Hotel & Guest House" <${process.env.SMTP_FROM || smtpUser}>`,
                        to: email,
                        subject: `${otp} is your Addy Hotel verification code`,
                        text: `Hello,\n\nYour login verification code for Addy Hotel & Guest House is: ${otp}\n\nThis code will expire in 10 minutes.\nIf you did not request this code, please ignore this email.\n\nWarm regards,\nAddy Hotel Team`,
                        html: `
                        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; borderRadius: 8px;">
                            <h2 style="color: #0f172a; margin-top: 0;">Addy Hotel & Guest House</h2>
                            <p style="color: #475569; font-size: 15px;">Use the following 6-digit verification code to complete your login:</p>
                            <div style="margin: 24px 0; text-align: center;">
                                <span style="display: inline-block; font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #047857; background: #ecfdf5; padding: 12px 28px; border-radius: 8px; border: 1px solid #a7f3d0;">
                                    ${otp}
                                </span>
                            </div>
                            <p style="color: #64748b; font-size: 13px;">This code is valid for 10 minutes. Please do not share it with anyone.</p>
                            <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 20px 0;" />
                            <p style="color: #94a3b8; font-size: 11px; margin-bottom: 0;">If you did not attempt to sign in, you can safely disregard this message.</p>
                        </div>
                    `
                    });
                    console.log(`📧 [REAL EMAIL DELIVERED via SMTP] To: ${email} | Code: ${otp}`);
                    return true;
                }
                catch (error) {
                    console.error("❌ Failed to deliver email via SMTP:", error);
                    throw error;
                }
            }
            else {
                // Development fallback log
                console.log(`\n==================================================`);
                console.log(`📧 [EMAIL OTP DISPATCHED]`);
                console.log(`To Email: ${email}`);
                console.log(`Verification Code: ${otp}`);
                console.log(`(Configure SMTP_USER and SMTP_PASS in backend/.env for real inbox delivery)`);
                console.log(`==================================================\n`);
                return true;
            }
        });
    }
    /**
     * Backward-compatible helper for legacy calls
     */
    static sendOTP(destination, otp) {
        return __awaiter(this, void 0, void 0, function* () {
            if (destination.includes("@")) {
                return this.sendEmail(destination, otp);
            }
            else {
                return this.sendSMS(destination, otp);
            }
        });
    }
}
exports.NotificationService = NotificationService;
