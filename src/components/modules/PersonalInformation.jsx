import { useState } from "react";
import styles from "./PersonalInformation.module.css";
import { useAuth } from "@/providers/AuthContext";
import { useForm, Controller } from "react-hook-form";
import TextInput from "@/ui/TextInput";
import { toPersianNumbers } from "@/utils/toPersionNumber";
import { DatePicker } from "zaman";
import { yupResolver } from "@hookform/resolvers/yup";

// nativeDateInput: use the browser's own date input (same as the passengers form
// on the reservation page) instead of the zaman DatePicker used on the profile page.
function PersonalInformation({ nativeDateInput = false }) {
  const [isEdit, setIsEdit] = useState(false);
  const { user, editUser } = useAuth();

  const {
    control,
    reset,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const formatToYMD = (date) => {
    if (!date) return;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // const editHandler = async (data) => {

  //   try {
  //     const [firstName, lastName] = data.name.split(" ");
  //     const birthDate = formatToYMD(data.birthDate?.value);
  //     const editedData = {
  //       ...data,
  //       firstName,
  //       lastName,
  //       birthDate,
  //     };
  //     delete editedData.name;
  //     await editUser(editedData);
  //     reset(data);
  //     setIsEdit(false);
  //   } catch (error) {
  //     console.log(error);
  //   }
  // };

  const editHandler = async (data) => {
    try {
      const nameParts = data.name.trim().split(/\s+/);
      const firstName = nameParts.shift();
      const lastName = nameParts.join(" ");
  
      if (!firstName || !lastName) return;
  
      // Native date input gives a "YYYY-MM-DD" string; the zaman DatePicker gives { value: Date }.
      const birthDate = nativeDateInput
        ? data.birthDate || undefined
        : formatToYMD(data.birthDate?.value);
  
      const editedData = {
        ...data,
        firstName,
        lastName,
        birthDate,
      };
  
      delete editedData.name;
  
      await editUser(editedData);
      reset(data);
      setIsEdit(false);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <form className={styles.container} onSubmit={handleSubmit(editHandler)}>
      <div className={styles.title}>
        <h2>Personal Information</h2>
        {!isEdit && <button onClick={() => setIsEdit(true)}>Edit</button>}
      </div>
      <div className={styles.innerContainer}>
        <div className={styles.inputContainer}>
          <span>Full Name</span>

          {isEdit ? (
            // <TextInput
            //   name="name"
            //   register={register}
            //   errors={errors}
            //   placeholder="Full Name"
            // />
            <TextInput
  name="name"
  register={(name) =>
    register(name, {
      required: "Full name is required.",
      validate: (value) => {
        const parts = value.trim().split(/\s+/).filter(Boolean);

        return (
          parts.length >= 2 ||
          "Please enter both first and last name."
        );
      },
    })
  }
  errors={errors}
  placeholder="Full Name"
/>
          ) : (
            <p>
              {user.firstName && user.lastName
                ? user.firstName + " " + user.lastName
                : "-"}
            </p>
          )}
        </div>
        <div className={styles.inputContainer}>
          <span>National ID</span>

          {isEdit ? (
            <TextInput
              name="nationalCode"
              register={register}
              errors={errors}
              placeholder="National ID"
            />
          ) : (
            <p>{user.nationalCode || "-"}</p>
          )}
        </div>
        <div className={styles.inputContainer}>
          <span>Gender</span>

          {isEdit ? (
            <select
              className={styles.selectGender}
              id="gender"
              {...register("gender")}
            >
              <option value="">Gender</option>
              <option value="female">female</option>
              <option value="male">male</option>
              <option value="other">other</option>
            </select>
          ) : (
            <p>
              {user.gender === "female"
                ? "female"
                : user.gender === "male"
                  ? "male"
                  : "other" || "-"}
            </p>
          )}
        </div>
        <div
          className={`${styles.inputContainer} ${isEdit && styles.birthDate}`}
        >
          <span>Date of Birth</span>

          {isEdit ? (
            nativeDateInput ? (
              <input
                type="date"
                id="birthDate"
                className={styles.nativeDateInput}
                max={new Date().toISOString().slice(0, 10)}
                defaultValue={user.birthDate?.slice(0, 10) || ""}
                aria-label="Date of Birth"
                {...register("birthDate")}
              />
            ) : (
              <Controller
                control={control}
                name="birthDate"
                id="birthDate"
                render={({ field }) => (
                  <DatePicker
                    locale="en"
                    round="x4"
                    accentColor="#197b4b"
                    direction="rtl"
                    position="right"
                    maxDate={new Date()}
                    inputClass={styles.datePickerInput}
                    inputAttributes={{ "aria-label": "Date of Birth" }}
                    className={styles.datePickerCalendar}
                    onChange={(value) => {
                      field.onChange(value);
                    }}
                  />
                )}
              />
            )
          ) : (
            <p>
              {user.birthDate
                ? new Date(user.birthDate).toLocaleDateString("en-US")
                : "-"}
            </p>
          )}
        </div>
      </div>
      {isEdit && (
        <div className={styles.control}>
          <button className="button-primary" type="submit">
            Add
          </button>
          <button className="button-secondary" onClick={() => setIsEdit(false)}>
            Cancel
          </button>
        </div>
      )}
    </form>
  );
}

export default PersonalInformation;
