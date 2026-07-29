import React, { useState, useEffect } from "react";


function buildDescription(poi) {
  const category = poi.category || "place";
  const city = poi.city || "the area";

  if (category === "Food and Drink") {
    return `A standout food and drink destination in ${city}, great for a short stop, local flavour, and a relaxed outing.`;
  }

  if (category === "Museums") {
    return `A strong museum stop in ${city}, ideal if you want culture, history, and an easy addition to your day.`;
  }

  if (category === "Nature Spots") {
    return `A scenic nature spot in ${city}, perfect for a refreshing break and a more relaxed pace.`;
  }

  if (category === "Landmarks") {
    return `One of the more notable landmarks in ${city}, offering a memorable stop for sightseeing and exploration.`;
  }

  if (category === "Hikes") {
    return `A worthwhile hiking option in ${city}, great for a more active stop with outdoor appeal.`;
  }

  return `A curated point of interest in ${city} that fits well into your trip based on quality, convenience, and overall experience.`;
}

function POICard({ poi, explanation, rank, user }) {
  const [showDetails, setShowDetails] = useState(false);
  const [showRecommendation, setShowRecommendation] = useState(false);
  const [showFullExplanation, setShowFullExplanation] = useState(false)

  // For viewing/submitting reviews on POIs
  const [showReviews, setShowReviews] = useState(false)
  const [reviews, setReviews] = useState([])
  const [avgRating, setAvgRating] = useState(null)
  const [newRating, setNewRating] = useState(5)
  const [newComment, setNewComment] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState("")

  const description = buildDescription(poi);
  const topPick = rank === 1;

  useEffect(() => {
    fetch(`/api/pois/${poi.id}/reviews`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAvgRating(data.rating);
          setReviews(data.reviews || []);
        }
      })
      .catch(() => {});
  }, [poi.id]);

  return (
    <div
      data-cy="poi-card"
      className="overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(15,23,42,0.10)]"
    >
      <div className="p-5">
        <div className="relative">
          {topPick && (
            <div className="absolute right-0 top-0 -translate-y-2">
              <span className="rounded-full bg-[linear-gradient(135deg,#2563eb_0%,#7c3aed_100%)] px-4 py-2 text-base font-semibold text-white shadow-lg">
                ✨ Top Pick
              </span>
            </div>
          )}

          <div className="pr-24">
            <h3 className="text-2xl font-bold text-slate-900">
              {poi.name}
            </h3>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full border px-3 py-1 text-sm text-slate-600">
                {poi.category}
              </span>

              {poi.preferenceScore === 1 && (
                <span className="rounded-full border px-3 py-1 text-sm text-green-600">
                  Preference Match
                </span>
              )}
            </div>

            <p className="mt-4 text-slate-500">
              {description}
            </p>
          </div>

          {(avgRating != null || poi.rating != null) && (
            <div className="absolute right-0 top-10 bg-slate-100 px-4 py-2 rounded-xl">
              ⭐ {avgRating ?? poi.rating}
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-4 border-t px-5 py-4">
        <button
          data-cy="more-info-btn"
          onClick={() => setShowDetails(!showDetails)}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          More Info
        </button>

        <button
          onClick={() => setShowRecommendation(!showRecommendation)}
          className="text-slate-500"
        >
          Why Recommended?
        </button>

        <button
          onClick={() => setShowReviews(!showReviews)}
          className="text-slate-500"
        >
          {showReviews ? "Hide Reviews" : `Reviews (${reviews.length})`}
        </button>
        
      </div>

      

      {showDetails && (
        <div className="bg-slate-50 px-5 py-4">
          <p>
            This is a curated{" "}
            <strong>{poi.category.toLowerCase()}</strong> stop in{" "}
            <strong>{poi.city}</strong>, selected because it fits naturally into your trip.
          </p>
        </div>
      )}

      {showRecommendation && (
        <div className="border-t border-slate-100 bg-[linear-gradient(135deg,#eff6ff_0%,#eef2ff_100%)] px-5 py-4">
          <p className="text-[15px] leading-7 text-slate-700">
            This POI surfaced strongly based on how well it fits your trip filters
            {poi.distance != null && (
              <>
                {" "}with a distance of <span className="font-semibold text-blue-700">{poi.distance.toFixed(1)} km</span>
              </>
            )}
            {poi.preferenceScore === 1 && (
              <>
                {" "}and alignment with one of your saved interests
              </>
            )}
            .
          </p>
        </div>
      )}

      {explanation && (
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-4">
          <p className="mb-2 text-base font-semibold text-slate-900">Why recommended</p>

          <p className="text-[15px] leading-7 text-slate-700">
            {showFullExplanation ? explanation : `${explanation.slice(0, 120)}...`}
          </p>

          <button
            onClick={() => setShowFullExplanation(!showFullExplanation)}
            className="mt-4 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition duration-200 hover:bg-slate-50"
          >
            {showFullExplanation ? "Show Less" : "Show More"}
          </button>
        </div>
      )}

      {showReviews && (
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 flex flex-col gap-3">

          {/* Existing reviews */}
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-400">No reviews yet — be the first!</p>
          ) : (
            reviews.map((r, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                <div className="flex justify-between items-center">
                  <p className="text-sm font-semibold text-slate-700">{r.username}</p>
                  <p className="text-sm text-yellow-500">{"⭐".repeat(r.rating)}</p>
                </div>
                {r.comment && <p className="mt-1 text-sm text-slate-500">{r.comment}</p>}
                <p className="mt-1 text-xs text-slate-400">{new Date(r.created_at).toLocaleDateString()}</p>
              </div>
            ))
          )}

          {/* Submit a review */}
          <div className="mt-1 border-t border-slate-200 pt-3">
            {user ? (
              <div className="flex flex-col gap-2">
                <p className="text-sm font-semibold text-slate-700">Leave a Review</p>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-slate-500">Rating:</label>
                  <select
                    value={newRating}
                    onChange={e => setNewRating(Number(e.target.value))}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-sm"
                  >
                    {[1, 2, 3, 4, 5].map(n => (
                      <option key={n} value={n}>{n} ⭐</option>
                    ))}
                  </select>
                </div>
                <textarea
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  placeholder="Write your review... (optional)"
                  className="rounded-lg border border-slate-200 p-2 text-sm"
                  rows={3}
                />
                <button
                  onClick={() => {
                    setSubmitting(true)
                    setSubmitMessage("")
                    fetch(`/api/pois/${poi.id}/reviews`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ firebase_uid: user.uid, rating: newRating, comment: newComment }),
                    })
                      .then(r => r.json())
                      .then(data => {
                        if (data.success) {
                          setReviews(data.reviews)
                          setAvgRating(data.newRating)
                          setNewComment("")
                          setNewRating(5)
                          setSubmitMessage("Review submitted! ✅")
                        } else {
                          setSubmitMessage("Something went wrong.")
                        }
                        setSubmitting(false)
                      })
                      .catch(() => { setSubmitMessage("Network error."); setSubmitting(false) })
                  }}
                  disabled={submitting}
                  className="rounded-full bg-[linear-gradient(135deg,#2563eb_0%,#4338ca_100%)] px-5 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition duration-200 hover:opacity-95 disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
                {submitMessage && <p className="text-sm text-emerald-600">{submitMessage}</p>}
              </div>
            ) : (
              <p className="text-sm text-slate-400">Log in to leave a review.</p>
            )}
          </div>
        </div>
      )}
      
    </div>
  );
}

export default POICard;