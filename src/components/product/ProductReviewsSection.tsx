"use client";

import { useState } from "react";
import Link from "next/link";
import { Star, ShieldCheck, Check, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ReviewItem, submitProductReview } from "@/services/review.service";

export function ProductReviewsSection({
  productId,
  productSlug,
  productName,
  canReview,
  isSignedIn,
  initialReviews,
}: {
  productId: string;
  productSlug: string;
  productName: string;
  canReview: boolean;
  isSignedIn: boolean;
  initialReviews: ReviewItem[];
}) {
  const [reviews, setReviews] = useState(initialReviews);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const totalReviews = reviews.length;
  const avgRating =
    totalReviews > 0
      ? (
          reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews
        ).toFixed(1)
      : null;

  const ratingCounts = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    percentage:
      totalReviews > 0
        ? Math.round(
            (reviews.filter((r) => r.rating === stars).length / totalReviews) *
              100
          )
        : 0,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const res = await submitProductReview({
        productId,
        rating,
        title: title.trim() || undefined,
        comment: comment.trim(),
        productSlug,
      });

      setFeedback(res);

      if (res.success) {
        setReviews((currentReviews) => [res.review, ...currentReviews]);
        setTitle("");
        setComment("");
        setShowForm(false);
      }
    } catch {
      setFeedback({
        success: false,
        message: "Failed to publish review. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-light-border/50 bg-white p-6 shadow-2xs sm:p-8 lg:p-10">
      <div className="space-y-8">
        {/* Header & Stats Grid */}
        <div
          className={`grid items-start gap-8 ${
            totalReviews > 0
              ? "lg:grid-cols-[0.85fr_1.15fr] lg:gap-12"
              : "max-w-2xl"
          }`}
        >
          <div className="space-y-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
              Community Feedback
            </span>
            <h2 className="text-2xl font-semibold tracking-tight text-charcoal sm:text-3xl font-heading">
              Customer Reviews
            </h2>
            <p className="text-sm leading-relaxed text-muted-grey">
              Honest reflections from our community on {productName}.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <span className="text-4xl font-bold tracking-tight text-forest font-heading">
                {avgRating ?? "—"}
              </span>
              <div>
                <div className="flex items-center gap-0.5 text-gold">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        avgRating && i < Math.round(Number(avgRating))
                          ? "fill-gold text-gold"
                          : "text-charcoal/15"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1 text-[11px] text-muted-grey">
                  Based on {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
                </p>
              </div>
            </div>

            <div className="pt-2">
              {canReview && isSignedIn ? (
                <Button
                  variant={showForm ? "outline" : "default"}
                  size="sm"
                  onClick={() => setShowForm(!showForm)}
                  className={`gap-2 rounded-full font-semibold shadow-none ${
                    showForm
                      ? "border-light-border text-charcoal"
                      : "bg-forest text-white hover:bg-deep-forest"
                  }`}
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  {showForm ? "Cancel" : "Write a review"}
                </Button>
              ) : canReview ? (
                <Link
                  href={`/login?callbackUrl=${encodeURIComponent(
                    `/product/${productSlug}#reviews`
                  )}`}
                  className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-deep-forest"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Sign in to review
                </Link>
              ) : (
                <p className="text-xs text-muted-grey">
                  Reviews are unavailable for this preview product.
                </p>
              )}
            </div>
          </div>

          {/* Star Rating Breakdown Bar */}
          {totalReviews > 0 && (
            <div className="space-y-3.5 rounded-2xl bg-ivory/80 p-5 sm:p-6">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-charcoal/70">
                Rating Breakdown
              </h3>
              {ratingCounts.map((rc) => (
                <div key={rc.stars} className="flex items-center gap-3 text-xs">
                  <span className="flex w-10 items-center gap-1 font-medium text-charcoal/80">
                    {rc.stars}
                    <Star className="h-3 w-3 fill-gold text-gold" />
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-sage">
                    <div
                      className="h-full rounded-full bg-forest transition-all"
                      style={{ width: `${rc.percentage}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-[11px] text-muted-grey">
                    {rc.percentage}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Feedback message */}
        {feedback && (
          <div
            role="status"
            className={`rounded-xl border p-4 text-sm font-medium ${
              feedback.success
                ? "border-forest/25 bg-sage/50 text-deep-forest"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {feedback.message}
          </div>
        )}

        {/* Write Review Form */}
        {showForm && (
          <div className="space-y-5 rounded-2xl bg-ivory/80 p-5 sm:p-7">
            <div className="border-b border-light-border pb-4">
              <h3 className="text-lg font-semibold tracking-tight text-charcoal font-heading">
                Write a review for {productName}
              </h3>
              <p className="mt-1 text-xs text-muted-grey">
                Your review will appear on this product page.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-charcoal/70">
                  Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      aria-pressed={rating === star}
                      className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= rating
                            ? "fill-gold text-gold"
                            : "text-charcoal/20"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 font-mono text-xs font-semibold text-charcoal">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="review-title"
                  className="text-xs font-semibold uppercase tracking-wide text-charcoal/70"
                >
                  Headline (Optional)
                </label>
                <Input
                  id="review-title"
                  placeholder="e.g. Easy to add to my daily routine"
                  value={title}
                  maxLength={100}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-white border-light-border focus-visible:ring-forest/30"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="review-comment"
                  className="text-xs font-semibold uppercase tracking-wide text-charcoal/70"
                >
                  Review <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="review-comment"
                  required
                  rows={4}
                  maxLength={2000}
                  placeholder={`What did you think of ${productName}?`}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full rounded-xl border border-light-border bg-white p-3 text-sm text-charcoal focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/15"
                />
                <p className="text-right text-[11px] text-muted-grey">
                  {comment.length}/2,000
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] text-muted-grey">
                  Only share feedback about {productName}.
                </p>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmitting}
                  className="gap-1.5 self-start rounded-full bg-forest px-5 font-semibold text-white shadow-none hover:bg-deep-forest sm:self-auto"
                >
                  <Check className="h-3.5 w-3.5" />
                  {isSubmitting ? "Submitting..." : "Submit Review"}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Reviews List */}
        <div className="divide-y divide-light-border/75">
          {reviews.length === 0 ? (
            <div className="rounded-2xl bg-ivory/70 px-6 py-10 text-center">
              <Star className="mx-auto h-6 w-6 text-gold" />
              <h3 className="mt-3 text-base font-semibold text-charcoal font-heading">
                No reviews yet
              </h3>
              <p className="mt-1 text-sm text-muted-grey">
                Be the first to share your experience with {productName}.
              </p>
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="space-y-2.5 py-5 first:pt-2 last:pb-0">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center gap-0.5 text-gold">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < rev.rating
                              ? "fill-gold text-gold"
                              : "text-charcoal/15"
                          }`}
                        />
                      ))}
                    </div>
                    {rev.title && (
                      <h4 className="text-sm font-semibold text-charcoal">
                        {rev.title}
                      </h4>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-grey">
                    <span className="font-medium text-charcoal">
                      {rev.authorName}
                    </span>
                    {rev.isVerifiedPurchase && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sage px-2 py-0.5 text-[10px] font-semibold text-deep-forest">
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                      </span>
                    )}
                    <span>
                      {new Date(rev.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-charcoal/80">
                  {rev.comment}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
