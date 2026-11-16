import { FilterMatchMode } from 'primereact/api';

export interface initValue {
    id_penomoran_surat: number | null;
    nama_penomoran: string;
    jenis_surat_id: number | null;
    format_nomor: string;
    jumlah_digit: number;
    nomor_awal: number;
    periode_reset: string;
    cakupan_sequence: string;
    tahap_penerbitan_nomor: string;
    status_aktif: number;
}

export interface State {
    load: boolean;
    data: any[];
    add: boolean;
    edit: boolean;
    delete: boolean;
    selectedData: any[];
    searchVal: string;
    filters: { global: { value: string | null; matchMode: FilterMatchMode } };
    letterTypes: any[];
    tokens: string[];
    preview: string;
    deleteRow: any;
    session: any;
}

export interface TableProps {
    state: State;
    setState: React.Dispatch<React.SetStateAction<State>>;
    formik: any;
    getData: () => void;
    handleDelete: () => void;
    confirmDelete: (row?: any) => void;
    toast: any;
}

export interface FormProps {
    state: State;
    setState: React.Dispatch<React.SetStateAction<State>>;
    formik: any;
    toast: any;
    getPreview: () => void;
    insertToken: (token: string) => void;
}

export const periodeOptions = [
    { label: 'Tidak Pernah', value: 'tidak_pernah' },
    { label: 'Tahunan', value: 'tahunan' },
    { label: 'Bulanan', value: 'bulanan' },
];

export const cakupanOptions = [
    { label: 'Global', value: 'global' },
    { label: 'Per Jenis Surat', value: 'per_jenis_surat' },
    { label: 'Per Unit Kerja', value: 'per_unit_kerja' },
    { label: 'Per Jenis Surat & Unit Kerja', value: 'per_jenis_surat_unit_kerja' },
];

export const tahapOptions = [
    { label: 'Saat Draft Dibuat', value: 'saat_draft_dibuat' },
    { label: 'Setelah Approval Final', value: 'setelah_approval_final' },
    { label: 'Saat Diterbitkan', value: 'saat_diterbitkan' },
];

export const statusOptions = [
    { label: 'Aktif', value: 1 },
    { label: 'Nonaktif', value: 0 },
];

export const optionLabel = (options: { label: string; value: any }[], value: any) =>
    options.find((item) => item.value === value)?.label || value || '-';

