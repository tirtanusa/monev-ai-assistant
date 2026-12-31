import { ATTENDANCE_TYPES } from '../types/index.js';

export const MONEV_HOST = 'monev.maganghub.kemnaker.go.id';
export const AI_STUDIO_URL = 'https://aistudio.google.com/apikey';

export const ROLE_PRESETS = [
  'Full-Stack Web Developer',
  'Frontend Developer',
  'Backend Developer',
  'UI/UX Designer',
  'Data Analyst',
  'Digital Marketing',
  'Admin / Operasional',
];

export const DIVISION_PRESETS = [
  'Engineering / IT',
  'Product & Design',
  'Data & Analytics',
  'Marketing & Growth',
  'Operasional / HR',
];

export const TONE_OPTIONS = [
  { value: 'formal', label: 'Formal', hint: 'Baku & resmi' },
  { value: 'semi-formal', label: 'Semi-Formal', hint: 'Rapi & natural' },
  { value: 'ringkas', label: 'Ringkas', hint: 'Singkat & padat' },
];

export const ATTENDANCE_OPTIONS = [
  {
    value: ATTENDANCE_TYPES.HADIR,
    label: 'Hadir',
    hint: '3 kolom isian',
    inputLabel: 'Catatan Aktivitas Hari Ini',
    placeholder: 'Misal: benerin bug login oauth, meeting sprint review, belajar docker compose',
  },
  {
    value: ATTENDANCE_TYPES.TIDAK_HADIR,
    label: 'Tidak Hadir + Keterangan',
    hint: '1 kolom keterangan',
    inputLabel: 'Alasan Ketidakhadiran',
    placeholder: 'Misal: izin sakit demam dan istirahat di rumah, tugas sprint sudah dikoordinasikan ke mentor',
  },
];

export const FIELDS_BY_ATTENDANCE_UI = Object.freeze({
  [ATTENDANCE_TYPES.HADIR]: [
    { key: 'uraian_aktivitas', label: 'Uraian Aktivitas' },
    { key: 'pembelajaran', label: 'Pembelajaran yang Diperoleh' },
    { key: 'kendala', label: 'Kendala yang Dialami' },
  ],
  [ATTENDANCE_TYPES.TIDAK_HADIR]: [
    { key: 'keterangan', label: 'Keterangan Tidak Hadir' },
  ],
});
