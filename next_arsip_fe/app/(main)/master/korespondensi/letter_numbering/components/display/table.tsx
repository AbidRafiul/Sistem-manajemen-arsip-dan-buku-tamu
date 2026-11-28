"use client";

import React from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Divider } from 'primereact/divider';
import { Dialog } from 'primereact/dialog';
import { FilterMatchMode } from 'primereact/api';
import { TableProps, periodeOptions, cakupanOptions, tahapOptions, optionLabel } from '../interfaces';
import { usePermissions } from '@/layout/context/permissionContext';

const Table = ({ state, setState, formik, getData, handleDelete, confirmDelete }: TableProps) => {
    const { canCreate, canUpdate, canDelete } = usePermissions();

    const renderHeader = () => (
        <div className="flex flex-wrap align-items-center justify-content-between gap-3">
            <span className="text-xl font-bold">Daftar Penomoran Surat</span>
            <div className="flex gap-2">
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText
                        value={state.searchVal}
                        onChange={(e) => {
                            const value = e.target.value;
                            const filters = { ...state.filters };
                            filters.global.value = value;
                            setState((p) => ({ ...p, searchVal: value, filters }));
                        }}
                        placeholder="Cari penomoran..."
                        className="w-full sm:w-24rem"
                    />
                </span>
                <Button
                    type="button"
                    icon="pi pi-filter-slash"
                    outlined
                    severity="danger"
                    className="p-button-sm"
                    onClick={() => {
                        const filters = { ...state.filters };
                        filters.global.value = null;
                        setState((p) => ({ ...p, searchVal: '', filters }));
                    }}
                    tooltip="Reset Filter"
                    tooltipOptions={{ position: 'top' }}
                />
            </div>
        </div>
    );

    const actionTemplate = (row: any) => (
        <div className="flex gap-2 justify-content-center">
            {canUpdate && (
                <Button
                    icon="pi pi-pencil"
                    outlined
                    tooltip="Edit"
                    onClick={() => {
                        formik.setValues({
                            id_penomoran_surat: row.id_penomoran_surat,
                            nama_penomoran: row.nama_penomoran,
                            jenis_surat_id: row.jenis_surat_id,
                            format_nomor: row.format_nomor,
                            jumlah_digit: row.jumlah_digit,
                            nomor_awal: row.nomor_awal,
                            periode_reset: row.periode_reset,
                            cakupan_sequence: row.cakupan_sequence,
                            tahap_penerbitan_nomor: row.tahap_penerbitan_nomor,
                            status_aktif: row.status_aktif,
                        });
                        setState((p) => ({ ...p, edit: true, add: false, preview: '' }));
                    }}
                />
            )}
            {canDelete && (
                <Button
                    icon="pi pi-trash"
                    outlined
                    severity="danger"
                    tooltip="Hapus / Nonaktifkan"
                    onClick={() => confirmDelete(row)}
                />
            )}
        </div>
    );

    const statusBodyTemplate = (row: any) => {
        const isActive = Boolean(row.status_aktif === 1 || row.status === 'active' || row.status === 'Aktif');
        return (
            <div className="flex align-items-center justify-content-center">
                <div
                    className="w-2rem h-2rem border-round flex align-items-center justify-content-center text-white shadow-1"
                    style={{ background: isActive ? '#22c55e' : '#ef4444', borderRadius: '8px' }}
                    title={isActive ? 'Aktif' : 'Tidak Aktif'}
                >
                    <i className={`pi ${isActive ? 'pi-check' : 'pi-times'} text-xs font-bold`} />
                </div>
            </div>
        );
    };

    const deleteFooterTemplate = (
        <div className="flex justify-content-center gap-2">
            <Button
                type="button"
                label="Batal"
                icon="pi pi-times"
                className="p-button-outlined p-button-secondary"
                onClick={() => setState((p) => ({ ...p, delete: false, deleteRow: null }))}
            />
            <Button
                type="button"
                label="Ya, Hapus"
                icon="pi pi-trash"
                severity="danger"
                loading={state.load}
                disabled={state.load}
                onClick={handleDelete}
            />
        </div>
    );

    return (
        <>
            <div className="card shadow-2 border-1 surface-border border-round-xl p-4 bg-white">
                <div className="flex flex-column gap-2 mb-4 px-1">
                    <h3 className="text-2xl font-bold m-0 text-900 flex align-items-center gap-2">
                        <i className="pi pi-sort-numeric-up text-primary"></i>
                        <span>Master Penomoran Surat</span>
                    </h3>
                    <div className="text-sm text-600">
                        Kelola format nomor surat keluar berdasarkan jenis surat.
                    </div>
                </div>

                <div className="flex justify-content-between mb-4">
                    <div className="flex flex-row align-items-center gap-2">
                        {canCreate && (
                            <Button
                                type="button"
                                label="Tambah"
                                icon="pi pi-plus"
                                outlined
                                onClick={() => {
                                    formik.resetForm();
                                    setState((p) => ({ ...p, add: true, edit: false, preview: '', selectedData: [] }));
                                }}
                            />
                        )}
                        {canCreate && canDelete && <Divider layout="vertical" className="hidden md:inline m-0" />}
                        {canDelete && (
                            <Button
                                type="button"
                                label={"Hapus" + (state.selectedData.length > 0 ? " (" + state.selectedData.length + ")" : "")}
                                icon="pi pi-trash"
                                outlined
                                severity="danger"
                                onClick={() => confirmDelete()}
                                disabled={state.selectedData.length === 0}
                            />
                        )}
                        {(canCreate || canDelete) && <Divider layout="vertical" className="hidden md:inline m-0" />}
                        <Button
                            type="button"
                            label="Refresh"
                            icon="pi pi-refresh"
                            outlined
                            onClick={getData}
                            loading={state.load}
                        />
                    </div>
                </div>

                {/* KETERANGAN STATUS BAR */}
                <div className="flex align-items-center gap-3 px-3 py-2 border-1 surface-border border-round-xl bg-white mb-3 shadow-1 w-full">
                    <div className="flex align-items-center gap-2 font-bold text-xs text-700 uppercase tracking-wider">
                        <i className="pi pi-info-circle text-primary text-base"></i> KETERANGAN STATUS:
                    </div>
                    <div className="flex align-items-center gap-2 text-xs font-semibold">
                        <span className="inline-block flex-shrink-0 shadow-1" style={{ width: '16px', height: '16px', backgroundColor: '#22c55e', borderRadius: '4px' }}></span>
                        <span className="text-700">Aktif</span>
                    </div>
                    <div className="flex align-items-center gap-2 text-xs font-semibold">
                        <span className="inline-block flex-shrink-0 shadow-1" style={{ width: '16px', height: '16px', backgroundColor: '#ef4444', borderRadius: '4px' }}></span>
                        <span className="text-700">Tidak Aktif</span>
                    </div>
                </div>

                <DataTable
                    value={state.data}
                    selection={state.selectedData}
                    onSelectionChange={(e) => setState((p) => ({ ...p, selectedData: e.value }))}
                    dataKey="id_penomoran_surat"
                    paginator
                    rows={10}
                    rowsPerPageOptions={[5, 10, 25]}
                    loading={state.load}
                    filters={state.filters}
                    globalFilterFields={['nama_penomoran', 'nama_jenis_surat', 'format_nomor']}
                    header={renderHeader()}
                    emptyMessage="Tidak ada data penomoran surat."
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    currentPageReportTemplate="Menampilkan {first} - {last} dari {totalRecords} data"
                >
                    <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>
                    <Column body={statusBodyTemplate} header="" style={{ width: '3.5rem', textAlign: 'center' }}></Column>
                    <Column field="nama_penomoran" header="Nama Penomoran" sortable className="font-semibold text-primary"></Column>
                    <Column field="nama_jenis_surat" header="Jenis Surat" sortable></Column>
                    <Column field="format_nomor" header="Format Nomor" style={{ minWidth: '18rem' }}></Column>
                    <Column field="jumlah_digit" header="Digit" style={{ width: '6rem', textAlign: 'center' }}></Column>
                    <Column header="Reset" body={(row) => optionLabel(periodeOptions, row.periode_reset)}></Column>
                    <Column header="Cakupan" body={(row) => optionLabel(cakupanOptions, row.cakupan_sequence)}></Column>
                    <Column header="Tahap" body={(row) => optionLabel(tahapOptions, row.tahap_penerbitan_nomor)}></Column>
                    <Column body={actionTemplate} exportable={false} align="center" header="Aksi" style={{ minWidth: '8rem', textAlign: 'center' }}></Column>
                </DataTable>
            </div>

            <Dialog
                header="Konfirmasi Hapus"
                visible={state.delete}
                onHide={() => setState((p) => ({ ...p, delete: false, deleteRow: null }))}
                modal
                style={{ width: '25rem' }}
                footer={deleteFooterTemplate}
            >
                <div className="flex flex-column align-items-center text-center gap-4 py-4">
                    <i className="pi pi-exclamation-triangle text-red-500 text-6xl" />
                    <div>
                        <h3 className="font-bold mb-2">
                            {state.deleteRow
                                ? 'Hapus Penomoran Surat Ini?'
                                : `Hapus ${state.selectedData.length} Penomoran Surat?`}
                        </h3>
                        <p className="text-color-secondary">
                            Data yang dinonaktifkan/dihapus tidak dapat dikembalikan.
                        </p>
                    </div>
                </div>
            </Dialog>
        </>
    );
};

export default Table;

