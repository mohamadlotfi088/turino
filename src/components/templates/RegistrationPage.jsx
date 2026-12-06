import PersonalInformation from "@/modules/PersonalInformation";
import styles from "./RegistrationPage.module.css";
import { getDuration } from "@/utils/getDuration";
import { toPersianNumbersWithComma } from "@/utils/toPersionNumber";
import toast from "react-hot-toast";
import app from "@/services/httpService";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function RegistrationPage({ user, basket }) {
  const router = useRouter();
  const [passengers, setPassengers] = useState([]);
  const [savedPassengers, setSavedPassengers] = useState([]);
  const [editingPassengers, setEditingPassengers] = useState({});
  const [isSavingPassengers, setIsSavingPassengers] = useState(false);
  useEffect(() => {
    if (Array.isArray(user?.savedPassengers)) {
      setPassengers(user.savedPassengers);
      setSavedPassengers(user.savedPassengers);
    }
  }, [user]);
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
    passengers.length === 0 ||
    passengers.some((passenger) =>
      !passenger.fullName.trim() ||
      !passenger.nationalCode.trim() ||
      !passenger.gender ||
      !passenger.birthDate
    );

  const isPassengerSaved = (passenger, index) => {
    const savedPassenger = savedPassengers[index];
    return Boolean(savedPassenger) &&
      passenger.fullName === savedPassenger.fullName &&
      passenger.nationalCode === savedPassenger.nationalCode &&
      passenger.gender === savedPassenger.gender &&
      passenger.birthDate?.slice(0, 10) === savedPassenger.birthDate?.slice(0, 10);
  };

  const handleSavePassenger = async (index) => {
    if (isPassengerSaved(passengers[index], index) && !editingPassengers[index]) {
      setEditingPassengers((current) => ({ ...current, [index]: true }));
      return;
    }

    if (!user || hasIncompletePassenger()) {
      toast.error("Complete all passenger details before saving.");
      return;
    }

    setIsSavingPassengers(true);
    try {
      const res = await app.put("/api/user/passengers", { passengers });
      const saved = res.data.passengers || passengers;
      setPassengers(saved);
      setSavedPassengers(saved);
      setEditingPassengers({});
      toast.success(res.data.message || "Passenger information saved.");
    } catch (error) {
      toast.error(error.message || "Unable to save passenger information.");
    } finally {
      setIsSavingPassengers(false);
    }
  };

  const handleSubmit = async () => {
    if (
      !user.firstName ||
      !user.lastName ||
      !user.gender ||
      !user.birthDate ||
      !user.nationalCode ||
      hasIncompletePassenger() && passengers.length > 0
    ) {
      toast.error("Please complete your profile and passenger information.", {
        styles: { fontSize: "16px" },
      });
      return;
    }
    try {
      const res = await app.post("/api/user/order", dataToSend);
      toast.success(res.data.data.message, { style: { fontSize: "16px" } });

      router.replace("/myTours");
    } catch (error) {
      toast.error(error.message || "Unable to complete your booking.");
    }
  };

  if (!user) return null;
  return (
    <div className={styles.container}>
      <div className={styles.bookingDetails}>
        <PersonalInformation />
        <section className={styles.passengers}>
          <div className={styles.passengerHeading}>
            <div>
              <h2>Additional Passengers</h2>
              <p>Primary passenger: {dataToSend.fullName}</p>
            </div>
            <button
              type="button"
              onClick={() => setPassengers((current) => [...current, { fullName: "", nationalCode: "", gender: "", birthDate: "" }])}
              disabled={passengerCount >= Number(basket?.availableSeats ?? Infinity)}
            >
              Add Passenger
            </button>
          </div>
          {passengers.map((passenger, index) => (
            <fieldset className={styles.passengerForm} key={index}>
              <legend>Passenger {index + 2}</legend>
              <label>Full Name<input required disabled={isPassengerSaved(passenger, index) && !editingPassengers[index]} value={passenger.fullName} onChange={(event) => setPassengers((items) => items.map((item, i) => i === index ? { ...item, fullName: event.target.value } : item))} /></label>
              <label>National ID<input required disabled={isPassengerSaved(passenger, index) && !editingPassengers[index]} value={passenger.nationalCode} onChange={(event) => setPassengers((items) => items.map((item, i) => i === index ? { ...item, nationalCode: event.target.value } : item))} /></label>
              <label>Gender<select required disabled={isPassengerSaved(passenger, index) && !editingPassengers[index]} value={passenger.gender} onChange={(event) => setPassengers((items) => items.map((item, i) => i === index ? { ...item, gender: event.target.value } : item))}>
                <option value="">Select gender</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option>
              </select></label>
              <label>Date of Birth<input required disabled={isPassengerSaved(passenger, index) && !editingPassengers[index]} type="date" value={passenger.birthDate?.slice(0, 10) || ""} onChange={(event) => setPassengers((items) => items.map((item, i) => i === index ? { ...item, birthDate: event.target.value } : item))} /></label>
              <div className={styles.passengerActions}>
                <button
                  className={styles.savePassengers}
                  type="button"
                  onClick={() => handleSavePassenger(index)}
                  disabled={isSavingPassengers}
                >
                  {isSavingPassengers ? "Saving..." : isPassengerSaved(passenger, index) && !editingPassengers[index] ? "Edit" : "Save Passenger"}
                </button>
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
          <span>{toPersianNumbersWithComma(totalPrice)}$</span>
        </div>
        <button onClick={handleSubmit}>Complete Booking</button>
      </div>
    </div>
  );
}

export default RegistrationPage;
