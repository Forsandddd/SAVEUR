'use client';

import { useState } from 'react';
import BookingForm from '@/components/BookingForm/BookingForm';
import ConfirmationScreen from '@/components/ConfirmationScreen/ConfirmationScreen';
import type { BookingFormData, BookingStatus } from '@/types/booking';
import styles from './BookingPage.module.css';

const initialBooking: BookingFormData = {
  name: '',
  phone: '',
  date: '',
  time: '',
  guests: 2,
  seat: '',
};

export default function BookingPage() {
  const [status, setStatus] = useState<BookingStatus>('idle');
  const [booking, setBooking] = useState<BookingFormData | null>(null);

  function handleBookingSubmit(data: BookingFormData) {
    setStatus('loading');

    window.setTimeout(() => {
      setBooking(data);
      setStatus('success');
    }, 1500);
  }

  function handleReset() {
    setBooking(null);
    setStatus('idle');
  }

  return (
    <main className={styles.page}>
      <section className={styles.intro} aria-label="О ресторане">
        <p className={styles.brand}>SAVEUR</p>
        <h1>Бронирование столика</h1>
        <p>
          Выберите удобный день, время и количество гостей Мы подготовим столик
          и подтвердим детали бронирования сразу после отправки формы
        </p>
      </section>

      <section className={styles.panel} aria-live="polite">
        {status === 'success' && booking ? (
          <ConfirmationScreen booking={booking} onReset={handleReset} />
        ) : (
          <BookingForm
            defaultValue={initialBooking}
            isLoading={status === 'loading'}
            onSubmit={handleBookingSubmit}
          />
        )}
      </section>
    </main>
  );
}
