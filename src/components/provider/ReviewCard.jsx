import React from 'react';
import { Star } from 'lucide-react';
import { format } from 'date-fns';

export default function ReviewCard({ review }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-orange-400 flex items-center justify-center text-white font-medium">
            {review.reviewer_name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div>
            <h4 className="font-medium text-gray-900">
              {review.reviewer_name || 'Anonymous'}
            </h4>
            {review.event_type && (
              <p className="text-xs text-gray-500">{review.event_type}</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`w-4 h-4 ${
                star <= review.rating
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-gray-200'
              }`}
            />
          ))}
        </div>
      </div>

      {review.comment && (
        <p className="text-gray-600 text-sm leading-relaxed">{review.comment}</p>
      )}

      {review.created_date && (
        <p className="text-xs text-gray-400 mt-3">
          {format(new Date(review.created_date), 'MMM d, yyyy')}
        </p>
      )}
    </div>
  );
}