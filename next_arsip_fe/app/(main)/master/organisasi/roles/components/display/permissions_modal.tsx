import React from 'react';
import { Dialog } from 'primereact/dialog';
import { TreeTable } from 'primereact/treetable';
import { Column } from 'primereact/column';
import { Checkbox } from 'primereact/checkbox';
import { Button } from 'primereact/button';

interface PermissionsModalProps {
    state: any;
    setState: any;
    toast: any;
    handleSavePermissions: () => void;
}

const PermissionsModal = ({ state, setState, toast, handleSavePermissions }: PermissionsModalProps) => {

    const handleHide = () => {
        setState((prev: any) => ({ ...prev, permissionsVisible: false, activeRoleForPermissions: null }));
    };

    const onCheckboxChange = (node: any, field: string, checked: boolean) => {
        // Deep clone tree nodes to guarantee React re-renders properly
        let newNodes = JSON.parse(JSON.stringify(state.permissionsNodes || []));

        // 1. TOP-DOWN: Terapkan perubahan ke node ini dan seluruh anak/keturunannya
        const cascadeDown = (n: any, val: boolean) => {
            n.data[field] = val;

            // Aturan konsistensi izin:
            // a. Jika aksi operasional (buat/ubah/hapus/setuju) dinyalakan, hak_lihat wajib otomatis menyala
            if (val && field !== 'hak_lihat') {
                n.data.hak_lihat = true;
            }
            // b. Jika hak_lihat dimatikan, semua aksi operasional di node ini wajib ikut mati
            if (!val && field === 'hak_lihat') {
                n.data.hak_buat = false;
                n.data.hak_ubah = false;
                n.data.hak_hapus = false;
                n.data.hak_setuju = false;
            }

            if (n.children && n.children.length > 0) {
                for (let child of n.children) {
                    cascadeDown(child, val);
                }
            }
        };

        // Cari target node dan jalankan cascadeDown
        const findAndCascade = (nodesList: any[]): boolean => {
            for (let n of nodesList) {
                if (n.key === node.key) {
                    cascadeDown(n, checked);
                    return true;
                }
                if (n.children && n.children.length > 0) {
                    if (findAndCascade(n.children)) return true;
                }
            }
            return false;
        };

        findAndCascade(newNodes);

        // 2. BOTTOM-UP: Sinkronkan status parent berdasarkan status anak-anaknya
        const syncAncestors = (n: any) => {
            if (!n.children || n.children.length === 0) {
                return;
            }

            // Jalankan rekursif untuk anak-anak terlebih dahulu (bottom-up traversal)
            for (let child of n.children) {
                syncAncestors(child);
            }

            // Hitung status anak-anak
            const hasAnyChildViewable = n.children.some((c: any) => Boolean(c.data.hak_lihat));
            const hasAnyChildAction = n.children.some((c: any) => Boolean(c.data[field]));

            if (field === 'hak_lihat') {
                // Parent folder otomatis aktif jika minimal ada 1 anak yang aktif
                n.data.hak_lihat = hasAnyChildViewable;

                // Jika seluruh anak sudah mati, matikan seluruh izin di parent ini
                if (!hasAnyChildViewable) {
                    n.data.hak_buat = false;
                    n.data.hak_ubah = false;
                    n.data.hak_hapus = false;
                    n.data.hak_setuju = false;
                }
            } else {
                // Untuk hak operasional (buat, ubah, hapus, setuju):
                n.data[field] = hasAnyChildAction;
                if (hasAnyChildAction) {
                    n.data.hak_lihat = true;
                }
            }
        };

        for (let rootNode of newNodes) {
            syncAncestors(rootNode);
        }

        setState((prev: any) => ({ ...prev, permissionsNodes: newNodes }));
    };

    const checkboxTemplate = (rowData: any, field: string) => {
        return (
            <div className="flex justify-content-center">
                <Checkbox
                    checked={Boolean(rowData.data[field])}
                    onChange={(e) => onCheckboxChange(rowData, field, e.checked || false)} />
            </div>
        );
    };

    const footer = (
        <div>
            <Button label="Batal" icon="pi pi-times" onClick={handleHide} className="p-button-text" />
            <Button label="Simpan" icon="pi pi-check" onClick={handleSavePermissions} autoFocus loading={state.permissionsSaving} disabled={state.permissionsLoading} />
        </div>
    );

    return (
        <Dialog
            header={`Konfigurasi Hak Akses: ${state.activeRoleForPermissions?.nama_peran || ''}`}
            visible={state.permissionsVisible}
            style={{ width: '80vw' }}
            footer={footer}
            onHide={handleHide}
            maximizable>
            <TreeTable value={state.permissionsNodes || []} loading={state.permissionsLoading} emptyMessage="Tidak ada data menu" className="p-treetable-sm">
                <Column field="nama_menu" header="Nama Menu" expander style={{ minWidth: '200px' }}></Column>
                <Column body={(data) => checkboxTemplate(data, 'hak_lihat')} header="Lihat" style={{ width: '100px', textAlign: 'center' }}></Column>
                <Column body={(data) => checkboxTemplate(data, 'hak_buat')} header="Tambah" style={{ width: '100px', textAlign: 'center' }}></Column>
                <Column body={(data) => checkboxTemplate(data, 'hak_ubah')} header="Ubah" style={{ width: '100px', textAlign: 'center' }}></Column>
                <Column body={(data) => checkboxTemplate(data, 'hak_hapus')} header="Hapus" style={{ width: '100px', textAlign: 'center' }}></Column>
                <Column body={(data) => checkboxTemplate(data, 'hak_setuju')} header="Setuju" style={{ width: '100px', textAlign: 'center' }}></Column>
            </TreeTable>
        </Dialog>
    );
};

export default PermissionsModal;
