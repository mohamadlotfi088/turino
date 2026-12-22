import styles from "./TransactionsPage.module.css";
import { formatPrice } from "@/utils/formatPrice";

function TransactionsPage({ transactions }) {
  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>Your Torino account</p>
        <h1>Transaction <span>history</span></h1>
        <p className={styles.description}>Review the payments and bookings on your account.</p>
      </header>

      {!transactions.length ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon} aria-hidden="true">↗</span>
          <h2>No transactions found</h2>
          <p>Your completed bookings and payments will appear here.</p>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.container}>
            <thead>
              <tr>
                <th>Date &amp; Time</th>
                <th>Price</th>
                <th>Transaction type</th>
                <th>Order number</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td>{new Date(t.createdAt).toLocaleDateString("en-US")}</td>
                  <td className={styles.amount}>{formatPrice(t.amount)}</td>
                  <td><span className={styles.type}>{t.type === "Refund" ? "Refund" : "Tour booking"}</span></td>
                  <td>Order {t.id.slice(1, 8)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default TransactionsPage;
