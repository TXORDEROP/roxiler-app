import React from 'react';

export default function StarRating({ value, onChange, readOnly }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <span className="star-rating">
      {stars.map((n) => (
        <span
          key={n}
          className={`star ${n <= (value || 0) ? 'filled' : ''} ${readOnly ? 'readonly' : ''}`}
          onClick={() => !readOnly && onChange && onChange(n)}
        >
          ★
        </span>
      ))}
    </span>
  );
}
