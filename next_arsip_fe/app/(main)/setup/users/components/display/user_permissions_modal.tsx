import React from 'react';
import { Dialog } from 'primereact/dialog';
import { TreeTable } from 'primereact/treetable';
import { Column } from 'primereact/column';
import { Checkbox } from 'primereact/checkbox';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';

interface UserPermissionsModalProps {
    state: any;
    setState: any;
    toast: any;
    handleSavePermissions: () => void;
    handleResetPermissions: () => void;
}

const UserPermissionsModal = ({
    state,
    setState,
    toast,
    handleSavePermissions,
    handleResetPermissions
}: UserPermissionsModalProps) => {

    const handleHide = () => {
        setState((prev: any) => ({
            ...prev,
            permissionsVisible: false,
            activeUserForPermissions: null
        }));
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
                    onChange={(e) => onCheckboxChange(rowData, field, Boolean(e.checked))}
                />
            </div>
        );
    };

    const footer = (
        <div className="flex justify-content-between align-items-center w-full">
            <div>
                <Button
                    type="button"
                    label="Reset ke Default Role"
                    icon="pi pi-refresh"
                    severity="warning"
                    outlined
                    className="p-button-sm"
                    onClick={handleResetPermissions}
                    loading={state.permissionsSaving}
                    disabled={state.permissionsLoading}
                    tooltip="Hapus pembatasan khusus dan kembalikan hak akses sesuai peran/role pengguna"
                />
            </div>
            <div className="flex gap-2">
                <Button
                    type="button"
                    label="Batal"
                    icon="pi pi-times"
                    onClick={handleHide}
                    className="p-button-text p-button-secondary"
                    disabled={state.permissionsSaving}
                />
                <Button
                    type="button"
                    label="Simpan Hak Akses"
                    icon="pi pi-check"
                    onClick={handleSavePermissions}
                    loading={state.permissionsSaving}
                    disabled={state.permissionsLoading}
                />
            </div>
        </div>
    );

    const activeUser = state.activeUserForPermissions;
    const rolesStr = activeUser?.role || (Array.isArray(activeUser?.roles) ? activeUser.roles.map((r: any) => r.nama_peran).join(', ') : '');

    return (
        <Dialog
            header={
                <div className="flex align-items-center gap-2">
                    <i className="pi pi-shield text-primary text-xl" />
                    <div>
                        <div className="font-bold text-lg text-900">
                            Atur Hak Akses Khusus: {activeUser?.nama_lengkap || activeUser?.nama_pengguna || ''}
                        </div>
                        <div className="text-xs text-500 font-normal mt-1 flex align-items-center gap-2">
                            <span>Username: <strong>{activeUser?.nama_pengguna}</strong></span>
                            {rolesStr && (
                                <span>| Peran Aktif: <Tag severity="info" value={rolesStr} className="text-xs" /></span>
                            )}
                        </div>
                    </div>
                </div>
            }
            visible={state.permissionsVisible}
            style={{ width: '85vw', maxWidth: '1200px' }}
            footer={footer}
            onHide={handleHide}
            maximizable
        >
            <div className="surface-100 p-3 border-round mb-3 text-xs text-700 flex align-items-start gap-2">
                <i className="pi pi-info-circle text-primary text-base mt-1" />
                <div className="line-height-3">
                    <strong>Catatan Pembatasan Akses Individual:</strong>
                    <br />
                    Pengaturan di bawah ini berlaku khusus untuk pengguna ini dan <strong>tidak mengubah hak akses role secara global</strong> (pengguna lain dengan role yang sama tetap memiliki hak akses penuh).
                    Gunakan tabel ini untuk memberikan akses lihat saja (view-only) tanpa hak tambah, ubah, atau hapus pada menu tertentu (misal: backup Staff Arsip).
                </div>
            </div>

            <TreeTable
                value={state.permissionsNodes || []}
                loading={state.permissionsLoading}
                emptyMessage="Tidak ada data menu"
                className="p-treetable-sm"
                tableStyle={{ minWidth: '50rem' }}
            >
                <Column field="nama_menu" header="Nama Menu" expander style={{ width: '35%' }}></Column>
                <Column body={(data) => checkboxTemplate(data, 'hak_lihat')} header="Lihat (View)" style={{ width: '13%', textAlign: 'center' }}></Column>
                <Column body={(data) => checkboxTemplate(data, 'hak_buat')} header="Tambah (Create)" style={{ width: '13%', textAlign: 'center' }}></Column>
                <Column body={(data) => checkboxTemplate(data, 'hak_ubah')} header="Ubah (Update)" style={{ width: '13%', textAlign: 'center' }}></Column>
                <Column body={(data) => checkboxTemplate(data, 'hak_hapus')} header="Hapus (Delete)" style={{ width: '13%', textAlign: 'center' }}></Column>
                <Column body={(data) => checkboxTemplate(data, 'hak_setuju')} header="Setujui (Approve)" style={{ width: '13%', textAlign: 'center' }}></Column>
            </TreeTable>
        </Dialog>
    );
};

export default UserPermissionsModal;

