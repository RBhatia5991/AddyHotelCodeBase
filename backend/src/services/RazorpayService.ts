import Razorpay from "razorpay";
import * as crypto from "crypto";

export class RazorpayService {
    static getClient() {
        return new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID || "",
            key_secret: process.env.RAZORPAY_KEY_SECRET || "",
        });
    }

    static async createOrder(amount: number, receipt: string) {
        if (process.env.RAZORPAY_KEY_ID === 'rzp_test_mock_id') {
            return {
                id: `mock_order_${Date.now()}`,
                amount: amount * 100,
                currency: "INR",
                receipt
            };
        }

        const client = this.getClient();
        return await client.orders.create({
            amount: amount * 100, // amount in smallest currency unit
            currency: "INR",
            receipt,
        });
    }

    static verifySignature(orderId: string, paymentId: string, signature: string) {
        if (process.env.RAZORPAY_KEY_ID === 'rzp_test_mock_id') {
            return true;
        }

        const secret = process.env.RAZORPAY_KEY_SECRET || "";
        const expectedSignature = crypto
            .createHmac("sha256", secret)
            .update(orderId + "|" + paymentId)
            .digest("hex");

        return expectedSignature === signature;
    }
}
