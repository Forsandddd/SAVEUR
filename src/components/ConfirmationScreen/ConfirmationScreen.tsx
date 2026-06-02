import type { BookingFormData } from '@/types/booking';
import { RESTAURANT_TABLES } from '@/utils/validation';
import styles from './ConfirmationScreen.module.css';

interface ConfirmationScreenProps {
  booking: BookingFormData;
  onReset: () => void;
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);

  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

export default function ConfirmationScreen({
  booking,
  onReset,
}: ConfirmationScreenProps) {
  const table = RESTAURANT_TABLES.find((item) => item.id === booking.seat);

  return (
    <div className={styles.screen}>
      <div className={styles.check} aria-hidden="true">
        ✓
      </div>
      <h2>Столик забронирован</h2>
      <p className={styles.text}>
        Спасибо, {booking.name.trim()}. Ниже детали вашего бронирования
      </p>

      <dl className={styles.details}>
        <div>
          <dt>Дата</dt>
          <dd>{formatDate(booking.date)}</dd>
        </div>
        <div>
          <dt>Время</dt>
          <dd>{booking.time}</dd>
        </div>
        <div>
          <dt>Гости</dt>
          <dd>{booking.guests}</dd>
        </div>
        <div>
          <dt>Место</dt>
          <dd>{table ? `${table.title}, ${table.zone}` : booking.seat}</dd>
        </div>
      </dl>

      <button className={styles.button} type="button" onClick={onReset}>
        Забронировать ещё
      </button>
    </div>
  );
}
