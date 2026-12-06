import styles from "./MyToursPage.module.css";
import MyTour from "@/modules/MyTour";

function MytoursPage({ tours }) {
  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>Your Torino account</p>
        <h1>My <span>tours</span></h1>
        <p className={styles.description}>Your upcoming adventures and past journeys, all in one place.</p>
      </header>

      {!tours.length ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon} aria-hidden="true">✦</span>
          <h2>No tours available</h2>
          <p>When you book a tour, the details will be saved here.</p>
        </div>
      ) : (
        <div className={styles.container}>
          {tours.map((tour, index) => (
            <MyTour tour={tour} key={index} />
          ))}
        </div>
      )}
    </main>
  );
}

export default MytoursPage;
