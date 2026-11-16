'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Toast } from 'primereact/toast';
import { FilterMatchMode } from 'primereact/api';
import { useFormik } from 'formik';
import { useSession } from 'next-auth/react';
import deleteData from '@/lib/axios/deleteData';
import getDataRequest from '@/lib/axios/getData';
import postData from '@/lib/axios/postData';
import putData from '@/lib/axios/putData';
import { showError, showSuccess } from '@/lib/tools/generalTools';
import {
    apiEndpoint,
    apiEndpointLetterTypes,
    apiEndpointTokens,
    apiEndpointPreview
} from './components/endpoints';
import { initValue, State } from './components/interfaces';
import Table from './components/display/table';
import Form from './components/display/form';

const initialValues: initValue = {
    id_penomoran_surat: null,
    nama_penomoran: '',
    jenis_surat_id: null,
    format_nomor: '{NOMOR_URUT}/{KODE_JENIS_SURAT}/{KODE_UNIT}/{BULAN_ROMAWI}/{TAHUN}',
    jumlah_digit: 3,
    nomor_awal: 1,
    periode_reset: 'tahunan',
    cakupan_sequence: 'per_jenis_surat',
    tahap_penerbitan_nomor: 'saat_draft_dibuat',
    status_aktif: 1,
};

const Page = () => {
    const toast = useRef<Toast>(null);
    const { data: session } = useSession();

    const [state, setState] = useState<State>({
        load: false,
        data: [],
        add: false,
        edit: false,
        delete: false,
        selectedData: [],
        searchVal: '',
        filters: { global: { value: null, matchMode: FilterMatchMode.CONTAINS } },
        letterTypes: [],
        tokens: [],
        preview: '',
        deleteRow: null,
        session: null
    });

    const userId = (session?.user as any)?.IdPengguna || (session?.user as any)?.id || null;

    const formik = useFormik({
        initialValues,
        validate: (values) => {
            const errors: Record<string, string> = {};
            if (!values.nama_penomoran) errors.nama_penomoran = 'Nama penomoran wajib diisi';
            if (!values.jenis_surat_id) errors.jenis_surat_id = 'Jenis surat wajib dipilih';
            if (!values.format_nomor) errors.format_nomor = 'Format nomor wajib diisi';
            if (!values.format_nomor?.includes('{NOMOR_URUT}')) errors.format_nomor = 'Format wajib memiliki {NOMOR_URUT}';
            if (!values.jumlah_digit || values.jumlah_digit < 1) errors.jumlah_digit = 'Jumlah digit tidak valid';
            if (!values.nomor_awal || values.nomor_awal < 1) errors.nomor_awal = 'Nomor awal tidak valid';
            return errors;
        },
        onSubmit: async (values) => {
            await handleSave(values);
        },
    });

    const getData = async () => {
        setState((p) => ({ ...p, load: true }));
        try {
            const res = await getDataRequest(apiEndpoint);
            setState((p) => ({ ...p, data: res.data?.data || [] }));
        } catch (error: any) {
            showError(toast, error?.response?.data?.message || 'Data penomoran surat gagal diambil');
        } finally {
            setState((p) => ({ ...p, load: false }));
        }
    };

    const getMasterData = async () => {
        try {
            const [letterRes, tokenRes] = await Promise.all([
                getDataRequest(apiEndpointLetterTypes),
                getDataRequest(apiEndpointTokens),
            ]);
            setState((p) => ({
                ...p,
                letterTypes: letterRes.data?.data || [],
                tokens: tokenRes.data?.data || []
            }));
        } catch (error: any) {
            showError(toast, error?.response?.data?.message || 'Master data gagal diambil');
        }
    };

    const getPreview = async () => {
        try {
            const res = await postData(apiEndpointPreview, {
                format_nomor: formik.values.format_nomor,
                jumlah_digit: formik.values.jumlah_digit,
                nomor: formik.values.nomor_awal || 1,
                jenis_surat_id: formik.values.jenis_surat_id,
                tanggal_surat: new Date().toISOString().slice(0, 10),
            });
            setState((p) => ({ ...p, preview: res.data?.data?.nomor_surat || '' }));
        } catch (error: any) {
            setState((p) => ({ ...p, preview: '' }));
            showError(toast, error?.response?.data?.message || 'Preview nomor gagal dibuat');
        }
    };

    const insertToken = (token: string) => {
        formik.setFieldValue('format_nomor', `${formik.values.format_nomor || ''}${token}`);
    };

    const handleSave = async (values: initValue) => {
        setState((p) => ({ ...p, load: true }));
        try {
            const body = {
                ...values,
                created_by: userId,
                updated_by: userId,
            };

            if (values.id_penomoran_surat) {
                await putData(`${apiEndpoint}/${values.id_penomoran_surat}`, body);
                showSuccess(toast, 'Penomoran surat berhasil diperbarui');
            } else {
                await postData(apiEndpoint, body);
                showSuccess(toast, 'Penomoran surat berhasil disimpan');
            }

            setState((p) => ({ ...p, add: false, edit: false, preview: '' }));
            formik.resetForm();
            await getData();
        } catch (error: any) {
            showError(toast, error?.response?.data?.message || 'Penomoran surat gagal disimpan');
        } finally {
            setState((p) => ({ ...p, load: false }));
        }
    };

    const confirmDelete = (row?: any) => {
        if (row) {
            setState((p) => ({ ...p, deleteRow: row, delete: true }));
        } else {
            if (state.selectedData.length < 1) return;
            setState((p) => ({ ...p, deleteRow: null, delete: true }));
        }
    };

    const handleDelete = async () => {
        setState((p) => ({ ...p, load: true }));
        try {
            if (state.deleteRow) {
                await deleteData(`${apiEndpoint}/${state.deleteRow.id_penomoran_surat}`, { updated_by: userId });
            } else if (state.selectedData.length > 0) {
                for (const item of state.selectedData) {
                    await deleteData(`${apiEndpoint}/${item.id_penomoran_surat}`, { updated_by: userId });
                }
            }
            showSuccess(toast, 'Penomoran surat berhasil dihapus / dinonaktifkan');
            setState((p) => ({ ...p, delete: false, deleteRow: null, selectedData: [] }));
            await getData();
        } catch (error: any) {
            showError(toast, error?.response?.data?.message || 'Penomoran surat gagal dinonaktifkan');
            setState((p) => ({ ...p, delete: false, deleteRow: null }));
        } finally {
            setState((p) => ({ ...p, load: false }));
        }
    };

    useEffect(() => {
        getData();
        getMasterData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (session) {
            setState((p) => ({ ...p, session }));
        }
    }, [session]);

    return (
        <>
            <Toast ref={toast} position="top-right" />
            <Table
                state={state}
                setState={setState}
                formik={formik}
                getData={getData}
                handleDelete={handleDelete}
                confirmDelete={confirmDelete}
                toast={toast}
            />
            <Form
                state={state}
                setState={setState}
                formik={formik}
                toast={toast}
                getPreview={getPreview}
                insertToken={insertToken}
            />
        </>
    );
};

export default Page;
