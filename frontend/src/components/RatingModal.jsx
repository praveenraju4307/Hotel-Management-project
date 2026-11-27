import React, { useState } from 'react';
import { X, Star, ChefHat, Heart, Sparkles, CheckCircle2, MessageSquare } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/sound';

export default function RatingModal({ order, isOpen, onClose, onReviewSubmitted }) {
  if (!isOpen) return null;

  const [foodRating, setFoodRating] = useState(5);
  const [chefRating, setChefRating] = useState(5);
  const [hospitalityRating, setHospitalityRating] = useState(5);
  const [comment, setComment] = useState('');
  const [customerName, setCustomerName] = useState(order?.customer_name || 'Honored Guest');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const chefName = order?.items?.[0]?.chef_name || 'Grand Master Chef';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    soundManager.playClick();

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_id: order?.id || null,
          customer_name: customerName,
          food_rating: foodRating,
          chef_rating: chefRating,
          hospitality_rating: hospitalityRating,
          comment,
          chef_name: chefName
        })
      });
      const data = await res.json();

      if (data.success) {
        soundManager.playSuccessChime();
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 }
        });
        setSubmitted(true);
        if (onReviewSubmitted) onReviewSubmitted();
      }
    } catch (err) {
      console.error(err);
      alert('Could not submit rating. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (rating, setRating) => {
    return (
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            className="p-1 hover:scale-110 transition-transform focus:outline-none"
          >
            <Star
              className={`w-6 h-6 ${
                star <= rating
                  ? 'fill-amber-400 text-amber-400 drop-shadow'
                  : 'text-stone-700 hover:text-amber-300'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-stone-900 border border-amber-600/40 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative text-stone-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-600/20 bg-stone-950/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-300">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
            </div>
            <div>
              <h3 className="font-royal text-lg font-bold text-amber-200">Rate Your Experience</h3>
              <p className="text-xs text-stone-400">Step 6: Food Taste, Master Chef & Royal Hospitality</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-stone-800 text-stone-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4 animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto">
              <Sparkles className="w-8 h-8" />
            </div>
            <h4 className="font-royal text-2xl font-bold text-white">धन्यवाद • Dhanyavaad!</h4>
            <p className="text-xs text-amber-200/80 max-w-sm mx-auto leading-relaxed">
              Your gracious rating has been conveyed to {chefName} and the kitchen brigade. We look forward to welcoming you back to the royal palace!
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs transition-all"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            
            {/* Rating Category 1: Food Taste */}
            <div className="bg-stone-950/70 p-3.5 rounded-2xl border border-stone-800 flex items-center justify-between">
              <div>
                <h4 className="font-royal text-xs font-bold text-amber-200">1. Food Taste & Flavors</h4>
                <p className="text-[10px] text-stone-400">Authenticity, aroma, and seasoning</p>
              </div>
              {renderStars(foodRating, setFoodRating)}
            </div>

            {/* Rating Category 2: Chef Mastery */}
            <div className="bg-stone-950/70 p-3.5 rounded-2xl border border-stone-800 flex items-center justify-between">
              <div>
                <h4 className="font-royal text-xs font-bold text-amber-200">2. Master Chef Craftsmanship</h4>
                <p className="text-[10px] text-stone-400">{chefName}</p>
              </div>
              {renderStars(chefRating, setChefRating)}
            </div>

            {/* Rating Category 3: Hospitality & Serving */}
            <div className="bg-stone-950/70 p-3.5 rounded-2xl border border-stone-800 flex items-center justify-between">
              <div>
                <h4 className="font-royal text-xs font-bold text-amber-200">3. Hospitality & Ambiance</h4>
                <p className="text-[10px] text-stone-400">Promptness of robot rover or royal steward</p>
              </div>
              {renderStars(hospitalityRating, setHospitalityRating)}
            </div>

            {/* Comments Input */}
            <div>
              <label className="text-xs font-medium text-amber-200 block mb-1">
                Your Royal Feedback or Testimonial
              </label>
              <textarea
                rows="3"
                placeholder="Share your culinary remarks, favorite dish, or compliments for the chef..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-950 border border-stone-700 focus:border-amber-400 text-xs text-stone-100 outline-none resize-none"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-sm shadow-xl transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-stone-950" />
              {submitting ? 'Submitting Review...' : 'Submit Gracious Review'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
