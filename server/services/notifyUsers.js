import cron from "node-cron";
import Order from "../models/Order.js";
import { User } from "../models/userModel.js"; // ✅ fixed
import { sendEmail } from "../utils/sendMail.js";

export const notifyPendingOrders = () => {
  // Runs every 30 minutes
  cron.schedule("*/30 * * * *", async () => {
    try {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);

      // Find orders still pending for more than 2 hours
      const pendingOrders = await Order.find({
        status: "pending",
        createdAt: { $lte: twoHoursAgo },
        notified: { $ne: true }, // prevent duplicate notifications
      }).populate("user", "name email");

      for (const order of pendingOrders) {
        if (order.user && order.user.email) {
          await sendEmail({
            email: order.user.email,
            subject: "Reminder: Your order is still pending",
            message: `Hi ${order.user.name},\n\nYour order #${order._id.slice(
              -6
            )} is still pending. Please complete payment or confirm your order.\n\nThank you for shopping with ZenMart!`,
          });

          // mark order as notified
          order.notified = true;
          await order.save();

          console.log(
            `Reminder email sent to ${order.user.email} for order ${order._id}.`
          );
        }
      }
    } catch (error) {
      console.error("Error in notifyPendingOrders service:", error);
    }
  });
};
