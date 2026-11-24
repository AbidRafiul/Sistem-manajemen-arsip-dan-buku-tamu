'use client';

import { usePermissions } from '@/layout/context/permissionContext';
import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Divider } from 'primereact/divider';
import { InputText } from 'primereact/inputtext';
import { Tag } from 'primereact/tag';
import { useEffect, useState } from 'react';
import { State } from '../interfaces';

const Table = ({ state, setState, formik, getData, handleDelete }: any) => {
  const { canCreate, canUpdate, canDelete } = usePermissions();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderHeader = () => (
    <div className="flex flex-wrap align-items-center justify-content-between gap-3">
      <span className="text-xl font-bold">Daftar Template Surat</span>
      <div className="flex gap-2">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            value={state.searchVal}
            onChange={(e) => {
              const value = e.target.value;
              const filters = { ...state.filters } as any;
              filters.global.value = value;
              setState((p: State) => ({ ...p, searchVal: value, filters }));
            }}
            placeholder="Cari template..." className="w-full sm:w-24rem" />
        </span>
        <Button
          type="button"
          icon="pi pi-filter-slash"
          outlined
          severity="danger"
          className="p-button-sm"
          onClick={() => {
            const filters = { ...state.filters } as any;
            if (filters.global) {
              filters.global.value = null;
            }
            setState((p: State) => ({ ...p, searchVal: '', filters }));
          }}
          tooltip="Reset Filter"
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    </div>
  );

  const statusTemplate = (rowData: any) => {
    const isActive = rowData.status === 'active' || rowData.status === 'in' || rowData.status === 'Aktif';
    return (
      <div className="flex align-items-center justify-content-center">
        <div
          className="w-2rem h-2rem border-round flex align-items-center justify-content-center text-white shadow-1"
          style={{ background: isActive ? '#22c55e' : '#ef4444', borderRadius: '8px' }}
          title={isActive ? 'Aktif' : 'Tidak Aktif'}
        >
          <i className={`pi ${isActive ? 'pi-chevron-down' : 'pi-times'} text-xs font-bold`} />
        </div>
      </div>
    );
  };

  const actionTemplate = (rowData: any) => (
    <div className="flex gap-2 justify-content-center">
      <Button type="button" icon="pi pi-eye" outlined severity="info" tooltip="Preview" tooltipOptions={{ position: 'top' }} onClick={() => {
        setState((p: State) => ({
          ...p,
          previewVisible: true,
          previewContent: rowData.isi_template || '',
          previewRow: rowData,
        }));
      }} />
      {canUpdate && <Button type="button" icon="pi pi-pencil" outlined tooltip="Edit" tooltipOptions={{ position: 'top' }} onClick={() => {
        formik.setValues({
          id: rowData.id_template || rowData.id,
          id_template: rowData.id_template || rowData.id,
          kode_template: rowData.kode_template,
          nama_template: rowData.nama_template,
          jenis_surat_id: rowData.jenis_surat_id || null,
          deskripsi: rowData.deskripsi || '',
          isi_template: rowData.isi_template || '',
          status: rowData.status || 'active',
          created_by: rowData.created_by,
          updated_by: rowData.updated_by,
        });
        setState((p: State) => ({ ...p, edit: true, add: false }));
      }} />}
      {canDelete && <Button type="button" icon="pi pi-trash" outlined severity="danger" tooltip="Nonaktifkan" tooltipOptions={{ position: 'top' }} onClick={() => setState((p: State) => ({ ...p, selectedData: [rowData], delete: true }))} />}
    </div>
  );



  return (
    <div className="card shadow-2 border-1 surface-border border-round-xl p-4 bg-white">
      <div className="flex flex-column gap-2 mb-4 px-1">
        <h3 className="text-2xl font-bold m-0 text-900 flex align-items-center gap-2">
          <i className="pi pi-file-edit text-primary"></i>
          <span>Master Template Surat</span>
        </h3>
        <div className="text-sm text-600">
          Kelola template surat resmi yang dapat dipakai berulang kali untuk surat keluar.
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
                setState((p: State) => ({ ...p, add: true, edit: false, selectedData: [] }));
              }}
            />
          )}
          {canCreate && canDelete && <Divider layout="vertical" className="hidden md:inline m-0" />}
          {canDelete && (
            <Button
              type="button"
              label={state.selectedData.length > 0 ? `Hapus (${state.selectedData.length})` : 'Hapus'}
              icon="pi pi-trash"
              outlined
              severity="danger"
              onClick={() => setState((p: State) => ({ ...p, delete: true }))}
              disabled={state.selectedData.length === 0}
            />
          )}
          {(canCreate || canDelete) && <Divider layout="vertical" className="hidden md:inline m-0" />}
          <Button type="button" label="Refresh" icon="pi pi-refresh" outlined onClick={() => getData()} loading={state.load} />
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

      <DataTable value={state.data} selection={state.selectedData} onSelectionChange={(e) => setState((p: State) => ({ ...p, selectedData: e.value }))} dataKey="id" paginator rows={10} rowsPerPageOptions={[5, 10, 25]} globalFilterFields={['kode_template', 'nama_template', 'status']} filters={state.filters} header={renderHeader()} emptyMessage="Tidak ada data ditemukan." loading={state.load} paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown" currentPageReportTemplate="Menampilkan {first} - {last} dari {totalRecords} data">
        {canDelete && <Column selectionMode="multiple" headerStyle={{ width: '3rem' }} />}
        <Column body={statusTemplate} header="" style={{ width: '3.5rem', textAlign: 'center' }} />
        <Column field="kode_template" header="Kode Template" sortable />
        <Column field="nama_template" header="Nama Template" sortable />
        <Column field="nama_jenis_surat" header="Jenis Surat" />
        <Column field="updated_at" header="Tanggal Update" body={(rowData: any) => rowData.updated_at ? new Date(rowData.updated_at).toLocaleDateString('id-ID') : '-'} />
        <Column body={actionTemplate} header="Aksi" style={{ minWidth: '10rem', textAlign: 'center' }} />
      </DataTable>

      {/* DIALOG PRATINJAU TEMPLATE SURAT */}
      <Dialog
        header={
          <div className="flex align-items-center gap-2">
            <i className="pi pi-file-edit text-primary text-xl" />
            <div>
              <div className="font-bold text-lg text-900">
                Pratinjau Template Surat
              </div>
              {state.previewRow && (
                <div className="text-xs text-500 font-normal mt-1 flex align-items-center gap-2">
                  <span>Kode: <strong>{state.previewRow.kode_template}</strong></span>
                  <span>|</span>
                  <span>Nama: <strong>{state.previewRow.nama_template}</strong></span>
                  {state.previewRow.nama_jenis_surat && (
                    <>
                      <span>|</span>
                      <span>Jenis: <Tag severity="info" value={state.previewRow.nama_jenis_surat} className="text-xs" /></span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        }
        visible={state.previewVisible}
        style={{ width: '65vw', maxWidth: '850px' }}
        breakpoints={{ '960px': '85vw', '641px': '98vw' }}
        onHide={() => setState((p: State) => ({ ...p, previewVisible: false, previewRow: null }))}
        modal
        maximizable
        footer={
          <div className="flex justify-content-between align-items-center w-full">
            <div>
              <Button
                type="button"
                label={copied ? "Tersalin!" : "Salin Teks"}
                icon={copied ? "pi pi-check" : "pi pi-copy"}
                severity={copied ? "success" : undefined}
                outlined
                className="p-button-sm"
                onClick={() => {
                  if (state.previewContent) {
                    navigator.clipboard.writeText(state.previewContent);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }
                }}
              />
            </div>
            <Button
              type="button"
              label="Tutup"
              icon="pi pi-times"
              className="p-button-text p-button-secondary"
              onClick={() => setState((p: State) => ({ ...p, previewVisible: false, previewRow: null }))}
            />
          </div>
        }
      >
        <div className="surface-50 border-round p-3 mb-3 text-xs text-700 flex align-items-center justify-content-between">
          <div className="flex align-items-center gap-2">
            <i className="pi pi-info-circle text-primary text-sm" />
            <span>Format di bawah merupakan susunan naskah dinas dengan tag placeholder variabel.</span>
          </div>
          {state.previewRow?.status && (
            <Tag 
              severity={state.previewRow.status === 'active' ? 'success' : 'danger'} 
              value={state.previewRow.status === 'active' ? 'Aktif' : 'Nonaktif'} 
              className="text-xs" 
            />
          )}
        </div>

        {state.previewRow?.deskripsi && (
          <div className="text-xs text-600 mb-3 italic">
            Keterangan: {state.previewRow.deskripsi}
          </div>
        )}

        <div className="bg-white border-1 surface-border border-round shadow-1 p-4" style={{ minHeight: '300px' }}>
          <pre
            className="m-0 text-900"
            style={{
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: '15px',
              lineHeight: '1.7',
            }}
          >
            {state.previewContent || 'Isi template kosong'}
          </pre>
        </div>
      </Dialog>
    </div>
  );
};

export default Table;
