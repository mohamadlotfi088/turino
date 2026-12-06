import styles from "./MyTour.module.css";

function MyTour({ tour }) {
  const tourDate = new Date(tour.endDate);
  const now = new Date();
  const isCompleted = tourDate <= now;

  return (
    <article className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <p className={styles.eyebrow}>Tour reservation</p>
          <h2>{tour.title}</h2>
        </div>
        <span className={`${styles.status} ${isCompleted ? styles.completed : styles.inProgress}`}>
          {isCompleted ? "Completed" : "In Progress"}
        </span>
      </div>

      <div className={styles.details}>
        <div className={styles.detail}>
          <span className={styles.label}>Route</span>
          <p>{tour.origin.value} <span className={styles.routeArrow}>→</span> {tour.destination.value}</p>
        </div>
        <div className={styles.detail}>
          <span className={styles.label}>Transportation</span>
          <p>{tour.fleetVehicle}</p>
        </div>
        <div className={styles.detail}>
          <span className={styles.label}>Departure</span>
          <p>{new Date(tour.startDate).toLocaleDateString("en-US", {
            year: "numeric", month: "long", day: "numeric", weekday: "long",
          })}</p>
        </div>
        <div className={styles.detail}>
          <span className={styles.label}>Return</span>
          <p>{new Date(tour.endDate).toLocaleDateString("en-US", {
            year: "numeric", month: "long", day: "numeric", weekday: "long",
          })}</p>
        </div>
      </div>

      <div className={styles.footer}>
        <p>Tour number <strong>{tour.id.slice(1, 8)}</strong></p>
        <p className={styles.amount}>Amount paid <strong>{tour.price}<span>$</span></strong></p>
      </div>
    </article>
  );
}

export default MyTour;
