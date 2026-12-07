"use server";

import { z } from "zod";
import { transactionDb } from "@/db";
import { notifications, outboxEvents } from "@/db/schema";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().email("Please enter a valid email address."),
  subject: z.string().trim().min(3, "Please enter a subject."),
  message: z.string().trim().min(10, "Please enter a message (at least 10 characters)."),
});

export async function submitContactEnquiry(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ success: boolean; error?: string }> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid contact details.",
    };
  }

  try {
    await transactionDb.transaction(async (tx) => {
      await tx.insert(notifications).values({
        recipientEmail: "wellness@kemcarenatural.com",
        title: `Contact Enquiry: ${parsed.data.subject}`,
        body: parsed.data.message,
        channel: "EMAIL",
        status: "PENDING",
        metadata: {
          senderName: parsed.data.name,
          senderEmail: parsed.data.email,
          source: "CONTACT_PAGE",
        },
      });

      await tx.insert(outboxEvents).values({
        eventType: "CONTACT_ENQUIRY_SUBMITTED",
        payload: parsed.data,
        status: "PENDING",
      });
    });

    return { success: true };
  } catch (err) {
    console.error("submitContactEnquiry error:", err);
    return {
      success: false,
      error: "Unable to send your message right now. Please try again later.",
    };
  }
}
