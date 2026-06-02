'use client';

import { ChangeEvent, FormEvent, FocusEvent, useMemo, useState } from 'react';
import SeatPickerModal from '@/components/SeatPickerModal/SeatPickerModal';
import type { BookingErrors, BookingFormData } from '@/types/booking';
import {
  BOOKING_PERIOD_DAYS,
  MAX_GUESTS,
  MIN_GUESTS,
  RESTAURANT_TABLES,
  TIME_SLOTS,
  formatDateInputValue,
  formatRussianPhone,
  validateBooking,
  validateDate,
  validateGuests,
  validateName,
  validatePhone,
  validateSeat,
  validateTime,
} from '@/utils/validation';
import styles from './BookingForm.module.css';

interface BookingFormProps {
  defaultValue: BookingFormData;
  isLoading: boolean;
  onSubmit: (data: BookingFormData) => void;
}

type FieldName = keyof BookingFormData;

interface DateOption {
  value: string;
  label: string;
}

function getBookingDateOptions(): DateOption[] {
  const formatter = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
  });

  return Array.from({ length: BOOKING_PERIOD_DAYS + 1 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);

    const value = formatDateInputValue(date);
    const label = formatter.format(date);

    if (index === 0) return { value, label: `Сегодня, ${label}` };
    if (index === 1) return { value, label: `Завтра, ${label}` };

    return { value, label };
  });
}

export default function BookingForm({
  defaultValue,
  isLoading,
  onSubmit,
}: BookingFormProps) {
  const [form, setForm] = useState<BookingFormData>(defaultValue);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [isSeatModalOpen, setIsSeatModalOpen] = useState(false);
  const dateOptions = useMemo(getBookingDateOptions, []);
  const selectedTable = RESTAURANT_TABLES.find((table) => table.id === form.seat);

  function setField(name: FieldName, value: string) {
    setForm((current) => {
      if (name === 'guests') {
        const guests = Number(value);
        const table = RESTAURANT_TABLES.find((item) => item.id === current.seat);

        return {
          ...current,
          guests,
          seat: table && table.seats < guests ? '' : current.seat,
        };
      }

      return {
        ...current,
        [name]: value,
      };
    });

    if (errors[name] || name === 'guests') {
      setErrors((current) => ({
        ...current,
        [name]: undefined,
        ...(name === 'guests' ? { seat: undefined } : {}),
      }));
    }
  }

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const field = event.target.name as FieldName;
    const value =
      field === 'phone' ? formatRussianPhone(event.target.value) : event.target.value;

    setField(field, value);
  }

  function handleBlur(
    event: FocusEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const field = event.target.name as FieldName;
    const value = field === 'guests' ? Number(event.target.value) : event.target.value;
    let error: string | null = null;

    if (field === 'name') error = validateName(String(value));
    if (field === 'phone') error = validatePhone(String(value));
    if (field === 'date') error = validateDate(String(value));
    if (field === 'time') error = validateTime(String(value));
    if (field === 'guests') error = validateGuests(Number(value));
    if (field === 'seat') error = validateSeat(String(value), form.guests);

    setErrors((current) => {
      const nextErrors = { ...current, [field]: error ?? undefined };

      if (field === 'guests' && form.seat) {
        const seatError = validateSeat(form.seat, Number(value));
        nextErrors.seat = seatError ?? undefined;
      }

      return nextErrors;
    });
  }

  function handleSeatBlur() {
    const error = validateSeat(form.seat, form.guests);
    setErrors((current) => ({ ...current, seat: error ?? undefined }));
  }

  function handleSeatSelect(seat: string) {
    setForm((current) => ({ ...current, seat }));
    setErrors((current) => ({ ...current, seat: undefined }));
    setIsSeatModalOpen(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateBooking(form);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      onSubmit(form);
    }
  }

  function errorId(field: FieldName) {
    return errors[field] ? `${field}-error` : undefined;
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.header}>
        <h2>Детали бронирования</h2>
        <p>Все поля обязательны для заполнения.</p>
      </div>

      <div className={styles.field}>
        <label htmlFor="name">Имя гостя</label>
        <input
          id="name"
          name="name"
          value={form.name}
          onChange={handleChange}
          onBlur={handleBlur}
          className={errors.name ? styles.invalid : ''}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errorId('name')}
          placeholder="Анна"
          disabled={isLoading}
        />
        {errors.name && <span id="name-error">{errors.name}</span>}
      </div>

      <div className={styles.field}>
        <label htmlFor="phone">Телефон</label>
        <input
          id="phone"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          onBlur={handleBlur}
          className={errors.phone ? styles.invalid : ''}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errorId('phone')}
          placeholder="+7(920)-037-10-11"
          inputMode="tel"
          disabled={isLoading}
        />
        {errors.phone && <span id="phone-error">{errors.phone}</span>}
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="date">Дата</label>
          <select
            id="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            onBlur={handleBlur}
            className={errors.date ? styles.invalid : ''}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errorId('date')}
            disabled={isLoading}
          >
            <option value="">Выберите день</option>
            {dateOptions.map((date) => (
              <option key={date.value} value={date.value}>
                {date.label}
              </option>
            ))}
          </select>
          {errors.date && <span id="date-error">{errors.date}</span>}
        </div>

        <div className={styles.field}>
          <label htmlFor="time">Время</label>
          <select
            id="time"
            name="time"
            value={form.time}
            onChange={handleChange}
            onBlur={handleBlur}
            className={errors.time ? styles.invalid : ''}
            aria-invalid={Boolean(errors.time)}
            aria-describedby={errorId('time')}
            disabled={isLoading}
          >
            <option value="">Выберите</option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          {errors.time && <span id="time-error">{errors.time}</span>}
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="guests">Количество гостей</label>
        <input
          id="guests"
          name="guests"
          type="number"
          min={MIN_GUESTS}
          max={MAX_GUESTS}
          value={form.guests}
          onChange={handleChange}
          onBlur={handleBlur}
          className={errors.guests ? styles.invalid : ''}
          aria-invalid={Boolean(errors.guests)}
          aria-describedby={errorId('guests')}
          disabled={isLoading}
        />
        {errors.guests && <span id="guests-error">{errors.guests}</span>}
      </div>

      <div className={styles.field}>
        <label htmlFor="seat">Место</label>
        <button
          id="seat"
          type="button"
          className={[styles.seatButton, errors.seat ? styles.invalid : ''].join(' ')}
          aria-invalid={Boolean(errors.seat)}
          aria-describedby={errorId('seat')}
          onBlur={handleSeatBlur}
          onClick={() => setIsSeatModalOpen(true)}
          disabled={isLoading}
        >
          {selectedTable
            ? `${selectedTable.title}, ${selectedTable.zone}, до ${selectedTable.seats} гостей`
            : 'Выбрать стол на схеме ресторана'}
        </button>
        {errors.seat && <span id="seat-error">{errors.seat}</span>}
      </div>

      <SeatPickerModal
        isOpen={isSeatModalOpen}
        selectedSeat={form.seat}
        guestCount={form.guests}
        onClose={() => setIsSeatModalOpen(false)}
        onSelect={handleSeatSelect}
      />

      <button className={styles.submit} type="submit" disabled={isLoading}>
        {isLoading ? (
          <>
            <span className={styles.spinner} aria-hidden="true" />
            Бронирую...
          </>
        ) : (
          'Забронировать'
        )}
      </button>
    </form>
  );
}
