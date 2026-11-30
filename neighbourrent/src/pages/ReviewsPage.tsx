import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { useAuth } from '../services/authContext';
import { RatingStars } from '../components/RatingStars';
import { Star, MessageSquare, Check, ArrowLeft } from 'lucide-react';

export const ReviewsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [searchParams] = useSearchParams();

  const listingId = searchParams.get('listingId') || '';
  const bookingId = searchParams.get('bookingId') || '';

  const reviews = storageService.getReviews();
  const filteredReviews = listingId ? reviews.filter((r) => r.listingId === listingId) : reviews;
  const listing = listingId ? storageService.getListingById(listingId) : null;

  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !comment.trim()) return;

    storageService.addReview({
      bookingId: bookingId || 'manual-review',
      listingId: listingId || 'list-1',
      reviewerId: currentUser.id,
      reviewerName: currentUser.name,
      reviewerAvatar: currentUser.avatar,
      targetId: listingId || 'list-1',
      targetType: 'listing',
      rating,
      comment: comment.trim(),
    });

    setComment('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Community Reviews & Ratings</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Verified peer feedback from equipment owners and renters across Chhattisgarh
        </p>
      </div>

      {/* Review Submission Form if targeted from a booking */}
      {listingId && (
        <form onSubmit={handleSubmitReview} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-navy-900">
              Leave a Review for: <span className="text-brand-600">{listing?.title}</span>
            </h3>
            <RatingStars rating={rating} interactive onRate={setRating} size="lg" />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Your Detailed Experience</label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the equipment condition? Did the owner provide helpful instructions at handover? Would you recommend this listing?"
              required
              className="w-full p-3 rounded-xl border border-slate-200 text-xs font-normal focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between">
            {submitted && <span className="text-xs font-bold text-emerald-600">Review published successfully!</span>}
            <button
              type="submit"
              className="ml-auto px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md shadow-brand-500/20"
            >
              Submit Review
            </button>
          </div>
        </form>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
          Recent Verified Reviews ({filteredReviews.length})
        </h3>

        <div className="space-y-3">
          {filteredReviews.map((rev) => (
            <div key={rev.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={rev.reviewerAvatar} alt={rev.reviewerName} className="w-9 h-9 rounded-xl object-cover" />
                  <div>
                    <span className="text-xs font-bold text-navy-900">{rev.reviewerName}</span>
                    <span className="text-[10px] text-slate-400 block">Verified Rental Participant</span>
                  </div>
                </div>
                <RatingStars rating={rev.rating} size="sm" />
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
              <span className="text-[10px] text-slate-400 block">
                {new Date(rev.createdAt).toLocaleDateString([], { dateStyle: 'medium' })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
