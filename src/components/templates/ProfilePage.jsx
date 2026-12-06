import AccountInformation from "@/modules/AccountInformation";
import BankInformation from "@/modules/BankInformation";
import PersonalInformation from "@/modules/PersonalInformation";
import styles from "./ProfilePage.module.css";

function ProfilePage() {
  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>Your Torino account</p>
        <h1>Profile <span>details</span></h1>
        <p className={styles.description}>
          Keep your personal, account, and payment information up to date for a smoother journey.
        </p>
      </header>
      <div className={styles.sections}>
        <AccountInformation />
        <PersonalInformation />
        <BankInformation />
      </div>
    </main>
  );
}

export default ProfilePage;
