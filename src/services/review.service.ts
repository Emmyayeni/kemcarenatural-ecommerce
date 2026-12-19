"use server";

import { db } from "@/db";
import { productReviews, orders, orderItems } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/permissions";
import { revalidatePath } from "next/cache";
import { getProductBySlug } from "@/repositories/product.repository";

export interface ReviewItem {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  isVerifiedPurchase: boolean;
  authorName: string;
  createdAt: Date;
}

export type SubmitProductReviewResult =
  | { success: false; message: string }
  | { success: true; message: string; review: ReviewItem };

function getReviewAuthorName(name?: string | null) {
  if (!name?.trim()) return "Customer";
  const [firstName, lastName] = name.trim().split(/\s+/);
  return lastName ? `${firstName} ${lastName[0]}.` : firstName;
}

export async function getProductReviews(
  productId: string
): Promise<ReviewItem[]> {
  const raw = await db.query.productReviews.findMany({
    where: and(
      eq(productReviews.productId, productId),
      eq(productReviews.isApproved, true)
    ),
    orderBy: [desc(productReviews.createdAt)],
    with: {
      user: {
        columns: { name: true },
      },
    },
  });

  return raw.map((review) => ({
    id: review.id,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    isVerifiedPurchase: review.isVerifiedPurchase,
    authorName: getReviewAuthorName(review.user?.name),
    createdAt: review.createdAt,
  }));
}

export async function submitProductReview(input: {
  productId: string;
  productSlug: string;
  rating: number;
  title?: string;
  comment: string;
}): Promise<SubmitProductReviewResult> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      success: false,
      message: "Please sign in to your Kemcare account to submit a review.",
    };
  }

  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    return { success: false, message: "Rating must be between 1 and 5 stars." };
  }

  const comment = input.comment.trim();
  const title = input.title?.trim() || null;
  if (!comment) {
    return { success: false, message: "Please provide a review comment." };
  }
  if (comment.length > 2000 || (title && title.length > 100)) {
    return {
      success: false,
      message: "Reviews must be 2,000 characters or fewer and titles 100 or fewer.",
    };
  }

  try {
    const product = await getProductBySlug(input.productSlug);
    if (!product || product.id !== input.productId) {
      return {
        success: false,
        message: "This product could not be verified. Please refresh and try again.",
      };
    }

    let hasPurchased = false;
    try {
      const customerOrders = await db.query.orders.findMany({
        where: and(eq(orders.userId, user.id), eq(orders.paymentStatus, "PAID")),
        with: {
          items: {
            where: eq(orderItems.productId, product.id),
          },
        },
      });
      hasPurchased = customerOrders.some(
        (order) => order.items && order.items.length > 0
      );
    } catch (error) {
      console.warn("Could not verify product purchase for review:", error);
    }

    const [savedReview] = await db
      .insert(productReviews)
      .values({
        productId: product.id,
        userId: user.id,
        rating: input.rating,
        title,
        comment,
        isVerifiedPurchase: hasPurchased,
        isApproved: true,
      })
      .returning({
        id: productReviews.id,
        createdAt: productReviews.createdAt,
      });

    if (!savedReview) {
      throw new Error("Review insert did not return a saved record.");
    }

    revalidatePath(`/product/${product.slug}`);

    return {
      success: true,
      message: "Thank you! Your review has been published.",
      review: {
        id: savedReview.id,
        rating: input.rating,
        title,
        comment,
        isVerifiedPurchase: hasPurchased,
        authorName: getReviewAuthorName(user.name),
        createdAt: savedReview.createdAt,
      },
    };
  } catch (error) {
    console.error("submitProductReview error:", error);
    return {
      success: false,
      message: "An unexpected error occurred while saving your review.",
    };
  }
}
