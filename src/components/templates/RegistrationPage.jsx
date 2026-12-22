import PersonalInformation from "@/modules/PersonalInformation";
import styles from "./RegistrationPage.module.css";
import { getDuration } from "@/utils/getDuration";
import toast from "react-hot-toast";
import app from "@/services/httpService";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatPrice } from "@/utils/formatPrice";

const emptyPassenger = { fullName: "", nationalCode: "", gender: "", birthDate: "" };

function RegistrationPage({ user, basket }) {
  const router = useRouter();
  // Companions belong only to this booking: the form always starts empty and
  // nothing is saved on the user's profile.
  const [passengers, setPassengers] = useState([]);
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const [isBooking, setIsBooking] = useState(false);

  const duration = getDuration(basket?.startDate, basket?.endDate) || 0;
  const passengerCount = passengers.length + 1;
  const totalPrice = Number(basket?.price || 0) * passengerCount;
  const dataToSend = {
    nationalCode: user?.nationalCode,
    fullName: user?.firstName + " " + user?.lastName,
    gender: user?.gender,
    birthDate: user?.birthDate,
    passengers,
  };

  const hasIncompletePassenger = () =>
    passengers.some(
      (passenger) =>
        !passenger.fullName.trim() ||
        !passenger.nationalCode.trim() ||
        !passenger.gender ||
        !passenger.birthDate
    );

  const updatePassenger = (index, field, value) =>
    setPassengers((items) =>
      items.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );

  const handleSubmit = async () => {
    if (
      !user.firstName ||
      !user.lastName ||
      !user.gender ||
      !user.birthDate ||
      !user.nationalCode ||
      hasIncompletePassenger()
    ) {
      toast.error("Please complete your profile and passenger information.", {
        style: { fontSize: "16px" },
      });
      return;
    }
    setIsBooking(true);
    try {
      await submitOrder();
    } catch (error) {
      // 409: this tour was already booked for the same passenger. Ask in a modal before booking again.
      if (error.status === 409) {
        setDuplicateWarning(error.message);
      } else {
        toast.error(error.message || "Unable to complete your booking.");
      }
    } finally {
      setIsBooking(false);
    }
  };

  const submitOrder = async (extra = {}) => {
    const res = await app.post("/api/user/order", { ...dataToSend, ...extra });
    toast.success(res.data.data.message, { style: { fontSize: "16px" } });
    router.replace("/myTours");
  };

  const handleConfirmDuplicate = async () => {
    setIsBooking(true);
    try {
      await submitOrder({ confirmDuplicate: true });
    } catch (error) {
      toast.error(error.message || "Unable to complete your booking.");
    } finally {
      setDuplicateWarning(null);
      setIsBooking(false);
    }
  };

  // Close the modal with the Escape key
  useEffect(() => {
    if (!duplicateWarning) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !isBooking) setDuplicateWarning(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [duplicateWarning, isBooking]);

  if (!user) return null;
  return (
    <div className={styles.container}>
      <div className={styles.bookingDetails}>
        <PersonalInformation nativeDateInput />
        <section className={styles.passengers}>
          <div className={styles.passengerHeading}>
            <div>
              <h2>Additional Passengers</h2>
              <p>Primary passenger: {dataToSend.fullName}</p>
            </div>
            <button
              type="button"
              onClick={() => setPassengers((current) => [...current, { ...emptyPassenger }])}
              disabled={passengerCount >= Number(basket?.availableSeats ?? Infinity)}
            >
              Add Passenger
            </button>
          </div>
          {passengers.map((passenger, index) => (
            <fieldset className={styles.passengerForm} key={index}>
              <legend>Passenger {index + 2}</legend>
              <label>Full Name<input required value={passenger.fullName} onChange={(event) => updatePassenger(index, "fullName", event.target.value)} /></label>
              <label>National ID<input required value={passenger.nationalCode} onChange={(event) => updatePassenger(index, "nationalCode", event.target.value)} /></label>
              <label>Gender<select required value={passenger.gender} onChange={(event) => updatePassenger(index, "gender", event.target.value)}>
                <option value="">Select gender</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option>
              </select></label>
              <label>Date of Birth<input required type="date" value={passenger.birthDate?.slice(0, 10) || ""} onChange={(event) => updatePassenger(index, "birthDate", event.target.value)} /></label>
              <div className={styles.passengerActions}>
                <button className={styles.removePassenger} type="button" onClick={() => setPassengers((items) => items.filter((_, i) => i !== index))}>Remove Passenger</button>
              </div>
            </fieldset>
          ))}
        </section>
      </div>
      <div className={styles.basket}>
        <div className={styles.basketTitle}>
          <h2>{basket?.title}</h2>
          <p>
            {duration}days and {duration - 1}
            night
          </p>
        </div>
        <div className={styles.basketPrice}>
          <p>Total ({passengerCount} {passengerCount === 1 ? "passenger" : "passengers"}):</p>
          <span>{formatPrice(totalPrice)}</span>
        </div>
        <button onClick={handleSubmit} disabled={isBooking}>Complete Booking</button>
      </div>
      {duplicateWarning && (
        <div
          className={styles.modalOverlay}
          onClick={() => !isBooking && setDuplicateWarning(null)}
        >
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="duplicate-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.modalIcon} aria-hidden="true">!</div>
            <h3 id="duplicate-title">Tour already booked</h3>
            <p>{duplicateWarning}</p>
            {basket?.title && <div className={styles.modalTour}>{basket.title}</div>}
            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.modalCancel}
                onClick={() => setDuplicateWarning(null)}
                disabled={isBooking}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.modalConfirm}
                onClick={handleConfirmDuplicate}
                disabled={isBooking}
              >
                {isBooking ? "Booking..." : "Book Again"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RegistrationPage;
