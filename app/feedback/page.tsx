'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import styles from './page.module.css'

export default function FeedbackPage() {
  const router = useRouter()
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [name, setName] = useState('')
  const [review, setReview] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const handleSubmit = async () => {
    if (rating === 0) {
      alert('Please select a star rating.')
      return
    }
    if (!review.trim()) {
      alert('Please write a short review.')
      return
    }

    setStatus('loading')

    try {
      const res = await fetch('/api/submit-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() || 'Anonymous', review: review.trim(), rating }),
      })

      if (!res.ok) throw new Error('Failed')
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <main className={styles.main}>
        <div className={styles.card}>
          <div className={styles.successIcon}>✓</div>
          <h2 className={styles.successHeading}>Thank you!</h2>
          <p className={styles.successText}>
            We appreciate your feedback. It helps us improve every day.
          </p>
          <button className={styles.backBtn} onClick={() => router.push('/')}>
            Back to home
          </button>
        </div>
      </main>
    )
  }

  const displayStars = hovered || rating

  return (
    <main className={styles.main}>
      <div className={styles.formCard}>
        <button className={styles.back} onClick={() => router.push('/')}>
          ← Back
        </button>

        <h1 className={styles.heading}>
          We're sorry to<br /><em>hear that</em>
        </h1>
        <p className={styles.subtext}>Help us do better — your feedback is private</p>

        {/* Stars */}
        <div className={styles.starsWrap}>
          <div
            className={styles.stars}
            onMouseLeave={() => setHovered(0)}
            role="group"
            aria-label="Star rating"
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                className={`${styles.star} ${star <= displayStars ? styles.starActive : ''}`}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHovered(star)}
                aria-label={`${star} star${star !== 1 ? 's' : ''}`}
              >
                ★
              </button>
            ))}
          </div>
          {displayStars > 0 && (
            <p className={styles.ratingLabel}>
              {['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][displayStars]}
            </p>
          )}
        </div>

        {/* Form */}
        <div className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="name">
              Name <span className={styles.optional}>(Optional)</span>
            </label>
            <input
              id="name"
              type="text"
              className={styles.input}
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="review">
              Review
            </label>
            <textarea
              id="review"
              className={styles.textarea}
              placeholder="Tell us your opinion — what could we do better?"
              value={review}
              onChange={(e) => setReview(e.target.value)}
              rows={5}
              maxLength={1000}
            />
          </div>

          <button
            className={styles.submitBtn}
            onClick={handleSubmit}
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Sending…' : 'Submit review'}
          </button>

          {status === 'error' && (
            <p className={styles.errorText}>
              Something went wrong. Please try again.
            </p>
          )}
        </div>
      </div>
    </main>
  )
}
