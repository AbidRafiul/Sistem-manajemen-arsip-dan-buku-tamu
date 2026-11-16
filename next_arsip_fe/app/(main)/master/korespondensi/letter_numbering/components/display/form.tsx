"use client";

import React, { useMemo } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { FormProps, periodeOptions, cakupanOptions, tahapOptions, statusOptions } from '../interfaces';
import { showError } from '@/lib/tools/generalTools';

const Form = ({ state, setState, formik, toast, getPreview, insertToken }: FormProps) => {
    const selectedLetterType = useMemo(
        () => state.letterTypes?.find((item) => item.jenis_surat_id === formik.values.jenis_surat_id),
        [state.letterTypes, formik.values.jenis_surat_id]
    );

    const isVisible = state.add || state.edit;

    const handleHide = () => {
        setState((p) => ({ ...p, add: false, edit: false, preview: '' }));
        formik.resetForm();
    };

    return (
        <Dialog
            visible={isVisible}
            header={state.edit ? 'Edit Penomoran Surat' : 'Tambah Penomoran Surat'}
            modal
            style={{ width: '760px', maxWidth: '95vw' }}
            onHide={handleHide}
            className="p-fluid"
        >
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    formik.setTouched({
                        nama_penomoran: true,
                        jenis_surat_id: true,
                        format_nomor: true,
                        jumlah_digit: true,
                        nomor_awal: true,
                    });
                    if (Object.keys(formik.errors).length > 0) {
                        showError(toast, Object.values(formik.errors)[0] as string || 'Harap lengkapi formulir dengan benar');
                        return;
                    }
                    formik.handleSubmit(e);
                }}
                className="flex flex-column gap-2 mt-0"
            >
                <div className="grid">
                    <div className="col-12 md:col-6 flex flex-column gap-2">
                        <label htmlFor="nama_penomoran" className="text-sm">
                            Nama Penomoran <span className="text-red-500">*</span>
                        </label>
                        <InputText
                            id="nama_penomoran"
                            value={formik.values.nama_penomoran}
                            className={formik.touched.nama_penomoran && formik.errors.nama_penomoran ? 'p-invalid' : ''}
                            onChange={(e) => formik.setFieldValue('nama_penomoran', e.target.value)}
                            placeholder="Contoh: Nomor Surat Keluar Umum"
                        />
                        {formik.touched.nama_penomoran && formik.errors.nama_penomoran && (
                            <small className="p-error">{formik.errors.nama_penomoran}</small>
                        )}
                    </div>

                    <div className="col-12 md:col-6 flex flex-column gap-2">
                        <label htmlFor="jenis_surat_id" className="text-sm">
                            Jenis Surat <span className="text-red-500">*</span>
                        </label>
                        <Dropdown
                            id="jenis_surat_id"
                            value={formik.values.jenis_surat_id}
                            options={state.letterTypes?.filter(
                                (item: any) => item.status === 'active' || item.jenis_surat_id === formik.values.jenis_surat_id
                            ) || []}
                            optionLabel="nama_jenis_surat"
                            optionValue="jenis_surat_id"
                            className={formik.touched.jenis_surat_id && formik.errors.jenis_surat_id ? 'p-invalid' : ''}
                            onChange={(e) => formik.setFieldValue('jenis_surat_id', e.value)}
                            placeholder="Pilih jenis surat"
                            filter
                        />
                        {formik.touched.jenis_surat_id && formik.errors.jenis_surat_id && (
                            <small className="p-error">{formik.errors.jenis_surat_id}</small>
                        )}
                    </div>

                    <div className="col-12 flex flex-column gap-2">
                        <label htmlFor="format_nomor" className="text-sm">
                            Format Nomor <span className="text-red-500">*</span>
                        </label>
                        <InputText
                            id="format_nomor"
                            value={formik.values.format_nomor}
                            className={formik.touched.format_nomor && formik.errors.format_nomor ? 'p-invalid' : ''}
                            onChange={(e) => formik.setFieldValue('format_nomor', e.target.value)}
                        />
                        {formik.touched.format_nomor && formik.errors.format_nomor && (
                            <small className="p-error">{formik.errors.format_nomor}</small>
                        )}
                        <div className="flex flex-wrap gap-2 mt-1">
                            {state.tokens?.map((token) => (
                                <Button
                                    key={token}
                                    type="button"
                                    text
                                    className="p-button-sm p-1 text-xs"
                                    label={token}
                                    onClick={() => insertToken(token)}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="col-12 md:col-4 flex flex-column gap-2">
                        <label htmlFor="jumlah_digit" className="text-sm">
                            Jumlah Digit <span className="text-red-500">*</span>
                        </label>
                        <InputNumber
                            inputId="jumlah_digit"
                            value={formik.values.jumlah_digit}
                            className={formik.touched.jumlah_digit && formik.errors.jumlah_digit ? 'p-invalid' : ''}
                            onValueChange={(e) => formik.setFieldValue('jumlah_digit', e.value || 1)}
                            min={1}
                        />
                        {formik.touched.jumlah_digit && formik.errors.jumlah_digit && (
                            <small className="p-error">{formik.errors.jumlah_digit}</small>
                        )}
                    </div>

                    <div className="col-12 md:col-4 flex flex-column gap-2">
                        <label htmlFor="nomor_awal" className="text-sm">
                            Nomor Awal <span className="text-red-500">*</span>
                        </label>
                        <InputNumber
                            inputId="nomor_awal"
                            value={formik.values.nomor_awal}
                            className={formik.touched.nomor_awal && formik.errors.nomor_awal ? 'p-invalid' : ''}
                            onValueChange={(e) => formik.setFieldValue('nomor_awal', e.value || 1)}
                            min={1}
                        />
                        {formik.touched.nomor_awal && formik.errors.nomor_awal && (
                            <small className="p-error">{formik.errors.nomor_awal}</small>
                        )}
                    </div>

                    <div className="col-12 md:col-4 flex flex-column gap-2">
                        <label htmlFor="status_aktif" className="text-sm">Status</label>
                        <Dropdown
                            id="status_aktif"
                            value={formik.values.status_aktif}
                            options={statusOptions}
                            onChange={(e) => formik.setFieldValue('status_aktif', e.value)}
                        />
                    </div>

                    <div className="col-12 md:col-4 flex flex-column gap-2">
                        <label htmlFor="periode_reset" className="text-sm">Periode Reset</label>
                        <Dropdown
                            id="periode_reset"
                            value={formik.values.periode_reset}
                            options={periodeOptions}
                            onChange={(e) => formik.setFieldValue('periode_reset', e.value)}
                        />
                    </div>

                    <div className="col-12 md:col-4 flex flex-column gap-2">
                        <label htmlFor="cakupan_sequence" className="text-sm">Cakupan Sequence</label>
                        <Dropdown
                            id="cakupan_sequence"
                            value={formik.values.cakupan_sequence}
                            options={cakupanOptions}
                            onChange={(e) => formik.setFieldValue('cakupan_sequence', e.value)}
                        />
                    </div>

                    <div className="col-12 md:col-4 flex flex-column gap-2">
                        <label htmlFor="tahap_penerbitan_nomor" className="text-sm">Tahap Penerbitan</label>
                        <Dropdown
                            id="tahap_penerbitan_nomor"
                            value={formik.values.tahap_penerbitan_nomor}
                            options={tahapOptions}
                            onChange={(e) => formik.setFieldValue('tahap_penerbitan_nomor', e.value)}
                        />
                    </div>
                </div>

                <div className="surface-50 border-round p-3 border-1 surface-border my-2">
                    <div className="flex justify-content-between align-items-center gap-2 flex-wrap">
                        <div>
                            <div className="font-semibold text-sm mb-1">Preview Nomor</div>
                            <div className="text-sm font-mono text-primary font-bold">
                                {state.preview || '-'}
                            </div>
                            {selectedLetterType && (
                                <div className="text-xs text-color-secondary mt-1">
                                    Jenis: {selectedLetterType.nama_jenis_surat} ({selectedLetterType.kode_jenis_surat})
                                </div>
                            )}
                        </div>
                        <Button
                            type="button"
                            icon="pi pi-eye"
                            label="Lihat Preview"
                            outlined
                            className="p-button-sm"
                            onClick={getPreview}
                        />
                    </div>
                </div>

                <div className="mt-2">
                    <Button
                        type="submit"
                        label={state.edit ? 'Perbarui' : 'Simpan'}
                        className="w-full p-button-primary"
                        loading={state.load}
                        disabled={state.load}
                    />
                </div>
            </form>
        </Dialog>
    );
};

export default Form;

