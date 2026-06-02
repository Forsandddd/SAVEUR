'use client';

import { RESTAURANT_TABLES } from '@/utils/validation';
import styles from './SeatPickerModal.module.css';

interface SeatPickerModalProps {
  isOpen: boolean;
  selectedSeat: string;
  guestCount: number;
  onClose: () => void;
  onSelect: (seat: string) => void;
}

export default function SeatPickerModal({
  isOpen,
  selectedSeat,
  guestCount,
  onClose,
  onSelect,
}: SeatPickerModalProps) {
  if (!isOpen) return null;

  return (
    <div className={styles.backdrop} role="presentation">
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="seat-modal-title"
      >
        <div className={styles.header}>
          <div>
            <h3 id="seat-modal-title">Схема ресторана</h3>
            <p>Выберите свободный столик под вашу компанию.</p>
          </div>
          <button className={styles.close} type="button" onClick={onClose}>
            ×
          </button>
        </div>

        <div className={styles.plan}>
          <div className={styles.windows}>Окна</div>
          <div className={styles.bar}>Бар</div>
          <div className={styles.kitchen}>Кухня</div>
          <div className={styles.aisle}>Проход</div>

          {RESTAURANT_TABLES.map((table) => {
            const isTooSmall = table.seats < guestCount;
            const isDisabled = table.busy || isTooSmall;
            const isSelected = selectedSeat === table.id && !isDisabled;

            return (
              <button
                key={table.id}
                type="button"
                className={[
                  styles.table,
                  styles[table.shape],
                  table.busy ? styles.busy : '',
                  isTooSmall ? styles.unavailable : '',
                  isSelected ? styles.selected : '',
                ].join(' ')}
                style={{ gridArea: table.area }}
                disabled={isDisabled}
                aria-pressed={isSelected}
                onClick={() => onSelect(table.id)}
              >
                <strong>{table.title}</strong>
                <span>{isTooSmall ? `до ${table.seats} мест` : `${table.seats} мест`}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.legend}>
          <span>
            <i className={styles.freeMark} /> Свободно
          </span>
          <span>
            <i className={styles.selectedMark} /> Выбрано
          </span>
          <span>
            <i className={styles.busyMark} /> Занято
          </span>
        </div>
      </div>
    </div>
  );
}
