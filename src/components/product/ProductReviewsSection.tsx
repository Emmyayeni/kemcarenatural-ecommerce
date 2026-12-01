"use client";

import { useState } from "react";
import { Star, ShieldCheck, Check, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ReviewItem, submitProductReview } from "@/services/review.service";

export function ProductReviewsSection({
  productId,
  productSlug,
  initialReviews,
  isLoggedIn,
}: {
  productId: string;
  productSlug: string;
  initialReviews: ReviewItem[];
  isLoggedIn: boolean;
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

  // Compute stats
  const totalReviews = reviews.length;
  const avgRating =
    totalReviews > 0
      ? (
          reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews
        ).toFixed(1)
      : "5.0";

  const ratingCounts = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((r) => r.rating === stars).length,
    percentage:
      totalReviews > 0
        ? Math.round(
            (reviews.filter((r) => r.rating === stars).length / totalReviews) *
              100
          )
        : stars === 5
        ? 100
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
        setReviews([
          {
            id: `rev-${Date.now()}`,
            rating,
            title: title.trim() || null,
            comment: comment.trim(),
            isVerifiedPurchase: true,
            authorName: "You (Verified Customer)",
            createdAt: new Date(),
          },
          ...reviews,
        ]);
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
    <section className="border-t border-light-border bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header & Stats Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-forest">
              Customer Experiences
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-charcoal font-heading">
              Verified Botanical Reviews
            </h2>
            <p className="text-xs sm:text-sm text-charcoal/70 leading-relaxed">
              Real feedback from customers across Nigeria integrating our remedies into their daily wellness rituals.
            </p>

            <div className="pt-2 flex items-baseline gap-3">
              <span className="text-4xl font-extrabold text-charcoal font-heading">
                {avgRating}
              </span>
              <div>
                <div className="flex items-center gap-1 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < Math.round(parseFloat(avgRating))
                          ? "fill-amber-400 text-amber-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-muted-grey mt-0.5">
                  Based on {totalReviews} verified community ratings
                </p>
              </div>
            </div>

            <div className="pt-4">
              <Button
                variant={showForm ? "outline" : "default"}
                size="sm"
                onClick={() => setShowForm(!showForm)}
                className="gap-2 shadow-2xs"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                {showForm ? "Cancel Review" : "Write a Review"}
              </Button>
            </div>
          </div>

          {/* Star Rating Breakdown Bar */}
          <div className="lg:col-span-7 rounded-2xl border border-light-border bg-cream/30 p-6 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal mb-4">
              Rating Breakdown
            </h3>
            {ratingCounts.map((rc) => (
              <div key={rc.stars} className="flex items-center gap-3 text-xs">
                <span className="w-12 font-medium text-charcoal/80 flex items-center gap-1">
                  {rc.stars} <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-light-border">
                  <div
                    className="h-full rounded-full bg-forest transition-all"
                    style={{ width: `${rc.percentage}%` }}
                  />
                </div>
                <span className="w-10 text-right text-muted-grey font-mono text-[11px]">
                  {rc.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Feedback message */}
        {feedback && (
          <div
            className={`rounded-xl p-4 text-xs font-medium border ${
              feedback.success
                ? "bg-sage/40 border-forest/30 text-deep-forest"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {feedback.message}
          </div>
        )}

        {/* Write Review Form */}
        {showForm && (
          <div className="rounded-2xl border border-forest/20 bg-cream/40 p-6 sm:p-8 space-y-5 animate-in fade-in duration-200">
            <div className="border-b border-light-border pb-3">
              <h3 className="text-lg font-bold text-charcoal font-heading">
                Share Your Botanical Experience
              </h3>
              <p className="text-xs text-muted-grey">
                Your review helps other wellness seekers choose with confidence.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Overall Star Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-charcoal ml-2 font-mono">
                    {rating} out of 5 stars
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Headline (Optional)
                </label>
                <Input
                  placeholder="e.g. Pure, vibrant green color and noticed high daily energy"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-charcoal/70">
                  Your Detailed Review <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="How did you use this remedy? How did it feel? Would you recommend it to family?"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full rounded-xl border border-black/15 bg-white p-3 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-forest"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <p className="text-[11px] text-muted-grey">
                  Reviews are checked for botanical authenticity before display.
                </p>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSubmitting}
                  className="gap-1.5"
                >
                  <Check className="h-3.5 w-3.5" />
                  {isSubmitting ? "Submitting..." : "Submit Review"}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-light-border pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating ? "fill-amber-400" : "text-gray-200"
                        }`}
                      />
                    ))}
                  </div>
                  {rev.title && (
                    <h4 className="text-sm font-bold text-charcoal font-heading">
                      {rev.title}
                    </h4>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-muted-grey">
                  <span className="font-semibold text-charcoal">
                    {rev.authorName}
                  </span>
                  {rev.isVerifiedPurchase && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-deep-forest">
                      <ShieldCheck className="h-3 w-3 text-emerald-600" />
                      Verified Purchase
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

              <p className="text-xs sm:text-sm text-charcoal/80 leading-relaxed">
                {rev.comment}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
