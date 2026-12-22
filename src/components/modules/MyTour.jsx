"use client";

import { useState } from "react";
import styles from "./MyTour.module.css";
import MyTourDetails from "./MyTourDetails";

// The card only shows the tour name and destination.
// Everything else is in the details modal.
function MyTour({ tour, onChanged }) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <article className={styles.container}>
      <div className={styles.titleGroup}>
        <p className={styles.eyebrow}>Tour reservation</p>
        <h2>{tour.title}</h2>
        <p className={styles.destination}>
          <span>Destination</span>
          {tour.destination?.value}
        </p>
      </div>
      <button
        type="button"
        className={styles.detailsButton}
        onClick={() => setShowDetails(true)}
      >
        Details
      </button>

      {showDetails && (
        <MyTourDetails
          tour={tour}
          onClose={() => setShowDetails(false)}
          onChanged={onChanged}
        />
      )}
    </article>
  );
}

export default MyTour;
