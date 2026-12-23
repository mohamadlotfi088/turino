"use client";

import Image from "next/image";
import styles from "./TourDetailsPage.module.css";
import { getDuration } from "@/utils/getDuration";
import UserTicket from "@/public/icons/UserTicket";
import Map from "@/public/icons/Map";
import MedalStar from "@/public/icons/MedalStar";
import Routing from "@/public/icons/Routing";
import Calender from "@/public/icons/Calender";
import Bus from "@/public/icons/Bus";
import ProfileUser from "@/public/icons/ProfileUser";
import Secure from "@/public/icons/Secure";
import app from "@/services/httpService";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import LoginModal from "@/modules/LoginModal";
import { formatPrice } from "@/utils/formatPrice";

function TourDetailsPage({ data }) {
  const [openLogin, setOpenLogin] = useState(false);
  const duration = getDuration(data?.startDate, data?.endDate);
  const router = useRouter();
  const isSoldOut = Number(data?.availableSeats) <= 0;
  const [showSoldOut, setShowSoldOut] = useState(isSoldOut);

  // Close the "fully booked" modal with the Escape key
  useEffect(() => {
    if (!showSoldOut) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setShowSoldOut(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showSoldOut]);

  const handleBookingTour = async () => {
    if (isSoldOut) return;
    try {
      const res = await app.put("/api/tour/booking", data.id);
      if (res.status === 200) {
        toast.success(res.data.data.message, { style: { fontSize: "14px" } });
        router.push("/registration");
      }
    } catch (error) {
      console.log(error);
      // 401/403: not logged in or session expired. Anything else: show the reason.
      if (error.status === 401 || error.status === 403) setOpenLogin(true);
      else toast.error(error.message || "Unable to book this tour.");
    }
  };

  const tourFacts = [
    { label: "Origin", value: data.origin.value, Icon: Routing },
    {
      label: "Tour start date",
      value: new Date(data.startDate).toLocaleDateString("en-US", {
        year: "numeric", month: "2-digit", day: "2-digit",
      }),
      Icon: Calender,
    },
    {
      label: "Return date",
      value: new Date(data.endDate).toLocaleDateString("en-US", {
        year: "numeric", month: "2-digit", day: "2-digit",
      }),
      Icon: Calender,
    },
    { label: "Transportation", value: data.fleetVehicle, Icon: Bus },
    { label: "Capacity", value: `${data.availableSeats} People`, Icon: ProfileUser },
    {
      label: "Insurance",
      value: data.insurance ? `Included · ${formatPrice(50000)}` : "Not included",
      Icon: Secure,
    },
  ];

  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="tour-title">
        <Image
          className={styles.heroImage}
          src={data.image}
          fill
          sizes="100vw"
          alt={data.title}
          unoptimized
          priority
        />
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>Explore · Discover · Experience</p>
          <h1 id="tour-title">{data.title}</h1>
          <p className={styles.duration}>{duration} days · {duration - 1} nights</p>
        </div>
      </section>

      <section className={styles.content} aria-label="Tour details and booking">
        <div className={styles.overview}>
          <div className={styles.details}>
            <p className={styles.sectionLabel}>Your journey</p>
            <h2>Everything you need for the trip</h2>
            <div className={styles.mainOptions}>
              <p><UserTicket /> Departure tour guide</p>
              <p><Map /> Travel itinerary</p>
              <p><MedalStar /> Quality assurance</p>
            </div>
            <div className={styles.options}>
              {tourFacts.map(({ label, value, Icon }) => (
                <div className={styles.option} key={label}>
                  <p><Icon />{label}</p>
                  <span>{value}</span>
                </div>
              ))}
            </div>
          </div>

          <aside className={styles.booking} aria-label="Book this tour">
            <p className={styles.bookingLabel}>Price per traveler</p>
            <p className={styles.price}><strong>{formatPrice(data.price)}</strong></p>
            <button onClick={handleBookingTour} disabled={isSoldOut}>
              {isSoldOut ? "Fully booked" : "Book this tour"}
            </button>
            <p className={styles.bookingNote}>Secure your place and get ready for your next adventure.</p>
          </aside>
        </div>
      <LoginModal openLogin={openLogin} setOpenLogin={setOpenLogin} />
      </section>
      {isSoldOut && showSoldOut && (
        <div className={styles.modalOverlay} onClick={() => setShowSoldOut(false)}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sold-out-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.modalIcon} aria-hidden="true">!</div>
            <h3 id="sold-out-title">This tour is fully booked</h3>
            <p>
              All seats for <strong>{data.title}</strong> have been taken, so it can no
              longer be booked. Please choose another tour.
            </p>
            <div className={styles.modalActions}>
              <button type="button" className={styles.modalCancel} onClick={() => setShowSoldOut(false)}>
                Close
              </button>
              <button type="button" className={styles.modalConfirm} onClick={() => router.push("/")}>
                Browse other tours
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default TourDetailsPage;
