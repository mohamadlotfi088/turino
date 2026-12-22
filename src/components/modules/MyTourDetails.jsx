"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import app from "@/services/httpService";
import styles from "./MyTourDetails.module.css";
import { formatPrice } from "@/utils/formatPrice";

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

const toDateInput = (value) => (value ? String(value).slice(0, 10) : "");

const emptyPassenger = { fullName: "", nationalCode: "", gender: "", birthDate: "" };

const isIncomplete = (person) =>
  !person.fullName?.trim() ||
  !person.nationalCode?.trim() ||
  !person.gender ||
  !person.birthDate;

function GenderSelect({ value, onChange }) {
  return (
    <select required value={value} onChange={onChange}>
      <option value="">Select gender</option>
      <option value="female">Female</option>
      <option value="male">Male</option>
      <option value="other">Other</option>
    </select>
  );
}

function MyTourDetails({ tour, onClose, onChanged }) {
  // mode: "view" | "edit" | "confirmDelete"
  const [mode, setMode] = useState("view");
  const [isBusy, setIsBusy] = useState(false);
  const [form, setForm] = useState(null);

  const isCompleted = new Date(tour.endDate) <= new Date();
  const duration = Math.max(
    Math.round((new Date(tour.endDate) - new Date(tour.startDate)) / 86400000) + 1,
    1
  );
  const primary = tour.primaryPassenger || {};
  const passengers = tour.passengers || [];
  const passengerCount = tour.passengerCount || passengers.length + 1;

  // Seats this reservation can use at most = seats it already holds + seats still free
  const maxTravelers = Number(tour.availableSeats ?? 0) + passengerCount;

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !isBusy) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isBusy, onClose]);

  const startEdit = () => {
    setForm({
      primary: {
        fullName: primary.fullName || "",
        nationalCode: primary.nationalCode || "",
        gender: primary.gender || "",
        birthDate: toDateInput(primary.birthDate),
      },
      passengers: passengers.map((passenger) => ({
        fullName: passenger.fullName || "",
        nationalCode: passenger.nationalCode || "",
        gender: passenger.gender || "",
        birthDate: toDateInput(passenger.birthDate),
      })),
    });
    setMode("edit");
  };

  const updatePrimary = (field, value) =>
    setForm((current) => ({ ...current, primary: { ...current.primary, [field]: value } }));

  const updatePassenger = (index, field, value) =>
    setForm((current) => ({
      ...current,
      passengers: current.passengers.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));

  const handleSave = async () => {
    if (isIncomplete(form.primary) || form.passengers.some(isIncomplete)) {
      toast.error("Please fill in all the fields for every passenger.");
      return;
    }

    setIsBusy(true);
    try {
      const res = await app.put(`/api/user/order/${tour.orderId}`, {
        fullName: form.primary.fullName.trim(),
        nationalCode: form.primary.nationalCode.trim(),
        gender: form.primary.gender,
        birthDate: form.primary.birthDate,
        passengers: form.passengers.map((passenger) => ({
          ...passenger,
          fullName: passenger.fullName.trim(),
          nationalCode: passenger.nationalCode.trim(),
        })),
      });
      toast.success(res.data.data.message || "Reservation updated.");
      await onChanged?.();
      setMode("view");
    } catch (error) {
      toast.error(error.message || "Unable to update the reservation.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async () => {
    setIsBusy(true);
    try {
      const res = await app.delete(`/api/user/order/${tour.orderId}`);
      toast.success(res.data.data.message || "Reservation cancelled.");
      await onChanged?.();
      onClose();
    } catch (error) {
      toast.error(error.message || "Unable to cancel the reservation.");
      setIsBusy(false);
    }
  };

  const tourFacts = [
    { label: "Route", value: `${tour.origin?.value} → ${tour.destination?.value}` },
    { label: "Transportation", value: tour.fleetVehicle },
    { label: "Departure", value: formatDate(tour.startDate) },
    { label: "Return", value: formatDate(tour.endDate) },
    { label: "Duration", value: `${duration} days` },
    { label: "Tour number", value: tour.id?.slice(1, 8) },
  ];

  return (
    <div className={styles.overlay} onClick={() => !isBusy && onClose()}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reservation-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Tour reservation</p>
            <h3 id="reservation-title">{tour.title}</h3>
          </div>
          <div className={styles.headerSide}>
            <span className={`${styles.status} ${isCompleted ? styles.completed : styles.inProgress}`}>
              {isCompleted ? "Completed" : "In Progress"}
            </span>
            <button
              type="button"
              className={styles.closeButton}
              onClick={onClose}
              disabled={isBusy}
              aria-label="Close"
            >
              ×
            </button>
          </div>
        </div>

        <div className={styles.body}>
          {/* ---------- Trip information ---------- */}
          <section>
            <h4>Trip information</h4>
            <div className={styles.facts}>
              {tourFacts.map(({ label, value }) => (
                <div className={styles.fact} key={label}>
                  <span>{label}</span>
                  <p>{value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ---------- Passengers ---------- */}
          <section>
            <div className={styles.sectionHeading}>
              <h4>Passengers</h4>
              {mode === "edit" && (
                <button
                  type="button"
                  className={styles.smallButton}
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      passengers: [...current.passengers, { ...emptyPassenger }],
                    }))
                  }
                  disabled={form.passengers.length + 1 >= maxTravelers}
                >
                  Add passenger
                </button>
              )}
            </div>

            {mode === "edit" ? (
              <div className={styles.editList}>
                <fieldset className={styles.passengerForm}>
                  <legend>Primary passenger</legend>
                  <label>Full Name<input value={form.primary.fullName} onChange={(e) => updatePrimary("fullName", e.target.value)} /></label>
                  <label>National ID<input value={form.primary.nationalCode} onChange={(e) => updatePrimary("nationalCode", e.target.value)} /></label>
                  <label>Gender<GenderSelect value={form.primary.gender} onChange={(e) => updatePrimary("gender", e.target.value)} /></label>
                  <label>Date of Birth<input type="date" value={form.primary.birthDate} onChange={(e) => updatePrimary("birthDate", e.target.value)} /></label>
                </fieldset>

                {form.passengers.map((passenger, index) => (
                  <fieldset className={styles.passengerForm} key={index}>
                    <legend>Passenger {index + 2}</legend>
                    <label>Full Name<input value={passenger.fullName} onChange={(e) => updatePassenger(index, "fullName", e.target.value)} /></label>
                    <label>National ID<input value={passenger.nationalCode} onChange={(e) => updatePassenger(index, "nationalCode", e.target.value)} /></label>
                    <label>Gender<GenderSelect value={passenger.gender} onChange={(e) => updatePassenger(index, "gender", e.target.value)} /></label>
                    <label>Date of Birth<input type="date" value={passenger.birthDate} onChange={(e) => updatePassenger(index, "birthDate", e.target.value)} /></label>
                    <div className={styles.removeRow}>
                      <button
                        type="button"
                        className={styles.removeButton}
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            passengers: current.passengers.filter((_, i) => i !== index),
                          }))
                        }
                      >
                        Remove passenger
                      </button>
                    </div>
                  </fieldset>
                ))}
              </div>
            ) : (
              <ul className={styles.passengerList}>
                {[{ ...primary, isPrimary: true }, ...passengers].map((person, index) => (
                  <li key={index}>
                    <div>
                      <strong>{person.fullName || "-"}</strong>
                      {person.isPrimary && <em>Primary</em>}
                    </div>
                    <p>
                      National ID {person.nationalCode || "-"} · {person.gender || "-"} ·{" "}
                      {person.birthDate ? new Date(person.birthDate).toLocaleDateString("en-US") : "-"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {mode === "confirmDelete" && (
            <div className={styles.confirmBox} role="alert">
              <strong>Cancel this reservation?</strong>
              <p>
                {passengerCount} seat{passengerCount > 1 ? "s" : ""} will be released and{" "}
                {formatPrice(tour.totalPrice)} will be refunded. This cannot be undone.
              </p>
            </div>
          )}
        </div>

        {/* ---------- Footer ---------- */}
        <div className={styles.footer}>
          <p className={styles.total}>
            {mode === "edit" ? (
              <>
                Total ({form.passengers.length + 1} traveler{form.passengers.length ? "s" : ""})
                <strong>{formatPrice(Number(tour.price) * (form.passengers.length + 1))}</strong>
              </>
            ) : (
              <>
                Total ({passengerCount} traveler{passengerCount > 1 ? "s" : ""})
                <strong>{formatPrice(tour.totalPrice)}</strong>
              </>
            )}
          </p>

          <div className={styles.actions}>
            {mode === "view" && (
              <>
                {isCompleted ? (
                  <p className={styles.note}>Completed tours can no longer be changed.</p>
                ) : (
                  <>
                    <button type="button" className={styles.dangerButton} onClick={() => setMode("confirmDelete")}>
                      Cancel reservation
                    </button>
                    <button type="button" className={styles.primaryButton} onClick={startEdit}>
                      Edit information
                    </button>
                  </>
                )}
              </>
            )}

            {mode === "edit" && (
              <>
                <button type="button" className={styles.secondaryButton} onClick={() => setMode("view")} disabled={isBusy}>
                  Discard
                </button>
                <button type="button" className={styles.primaryButton} onClick={handleSave} disabled={isBusy}>
                  {isBusy ? "Saving..." : "Save changes"}
                </button>
              </>
            )}

            {mode === "confirmDelete" && (
              <>
                <button type="button" className={styles.secondaryButton} onClick={() => setMode("view")} disabled={isBusy}>
                  Keep reservation
                </button>
                <button type="button" className={styles.dangerSolid} onClick={handleDelete} disabled={isBusy}>
                  {isBusy ? "Cancelling..." : "Yes, cancel it"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyTourDetails;
