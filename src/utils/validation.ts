import type { BookingErrors, BookingFormData } from '@/types/booking';

export const TIME_SLOTS = Array.from({ length: 11 }, (_, index) => {
  const hour = 12 + index;
  return `${hour}:00`;
});

export const MIN_GUESTS = 1;
export const MAX_GUESTS = 12;
export const BOOKING_PERIOD_DAYS = 90;

export interface RestaurantTable {
  id: string;
  title: string;
  seats: number;
  zone: string;
  busy: boolean;
  shape: 'round' | 'square' | 'wide';
  area: string;
}

export const RESTAURANT_TABLES: RestaurantTable[] = [
  { id: 'T1', title: 'Стол 1', seats: 2, zone: 'У окна', busy: false, shape: 'round', area: 't1' },
  { id: 'T2', title: 'Стол 2', seats: 4, zone: 'У окна', busy: true, shape: 'square', area: 't2' },
  { id: 'T3', title: 'Стол 3', seats: 4, zone: 'Основной зал', busy: false, shape: 'square', area: 't3' },
  { id: 'T4', title: 'Стол 4', seats: 6, zone: 'Основной зал', busy: false, shape: 'wide', area: 't4' },
  { id: 'T5', title: 'Стол 5', seats: 2, zone: 'У бара', busy: true, shape: 'round', area: 't5' },
  { id: 'T6', title: 'Стол 6', seats: 4, zone: 'Тихая зона', busy: false, shape: 'square', area: 't6' },
  { id: 'T7', title: 'Стол 7', seats: 8, zone: 'Тихая зона', busy: false, shape: 'wide', area: 't7' },
  { id: 'T8', title: 'Стол 8', seats: 12, zone: 'Зал для компаний', busy: false, shape: 'wide', area: 't8' },
];

const namePattern = /^[A-Za-zА-Яа-яЁё\s-]+$/;

function localDateOnly(date = new Date()) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function parseInputDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return localDateOnly(date);
}

export function formatDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function validateName(value: string): string | null {
  const name = value.trim();

  if (!name) return 'Введите имя гостя';
  if (name.length < 2) return 'Имя должно быть не короче 2 символов';
  if (!namePattern.test(name)) return 'Используйте только буквы, пробелы и дефис';

  return null;
}

export function validatePhone(value: string): string | null {
  const digits = value.replace(/\D/g, '');

  if (digits.length === 11 && (digits[0] === '7' || digits[0] === '8')) {
    return null;
  }

  return 'Введите корректный номер: +7 или 8, 10 цифр';
}

export function formatRussianPhone(value: string): string {
  let digits = value.replace(/\D/g, '');

  if (!digits) return '';

  if (digits.startsWith('8')) {
    digits = `7${digits.slice(1)}`;
  }

  if (!digits.startsWith('7')) {
    digits = `7${digits}`;
  }

  digits = digits.slice(0, 11);

  const code = digits.slice(1, 4);
  const first = digits.slice(4, 7);
  const second = digits.slice(7, 9);
  const third = digits.slice(9, 11);

  let phone = '+7';
  if (code) phone += `(${code}`;
  if (code.length === 3) phone += ')';
  if (first) phone += `-${first}`;
  if (second) phone += `-${second}`;
  if (third) phone += `-${third}`;

  return phone;
}

export function validateDate(value: string): string | null {
  if (!value) return 'Выберите дату';

  const selectedDate = parseInputDate(value);
  const today = localDateOnly();
  const maxDate = localDateOnly();
  maxDate.setDate(today.getDate() + BOOKING_PERIOD_DAYS);

  if (!selectedDate) return 'Проверьте дату';
  if (selectedDate < today) return 'Дата не может быть раньше сегодня';
  if (selectedDate > maxDate) return 'Бронирование доступно на ближайшие 90 дней';

  return null;
}

export function validateTime(value: string): string | null {
  if (!value) return 'Выберите время';
  if (!TIME_SLOTS.includes(value)) return 'Выберите время из доступных слотов';

  return null;
}

export function validateGuests(value: number): string | null {
  if (!Number.isInteger(value)) return 'Укажите целое число гостей';
  if (value < MIN_GUESTS || value > MAX_GUESTS) {
    return 'Можно забронировать столик на 1-12 гостей';
  }

  return null;
}

export function validateSeat(value: string, guests?: number): string | null {
  const table = RESTAURANT_TABLES.find((item) => item.id === value);

  if (!value) return 'Выберите место';
  if (!table) return 'Выберите место на схеме ресторана';
  if (table.busy) return 'Этот стол уже занят';
  if (guests && table.seats < guests) {
    return 'Выберите столик по количеству гостей';
  }

  return null;
}

export function validateBooking(data: BookingFormData): BookingErrors {
  const errors: BookingErrors = {};

  const nameError = validateName(data.name);
  const phoneError = validatePhone(data.phone);
  const dateError = validateDate(data.date);
  const timeError = validateTime(data.time);
  const guestsError = validateGuests(data.guests);
  const seatError = validateSeat(data.seat, data.guests);

  if (nameError) errors.name = nameError;
  if (phoneError) errors.phone = phoneError;
  if (dateError) errors.date = dateError;
  if (timeError) errors.time = timeError;
  if (guestsError) errors.guests = guestsError;
  if (seatError) errors.seat = seatError;

  return errors;
}
