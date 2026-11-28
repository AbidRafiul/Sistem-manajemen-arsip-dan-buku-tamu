'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import getData from '@/lib/axios/getData';
import { Toast } from 'primereact/toast';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { showError } from '@/lib/tools/generalTools';
import { DashboardState } from './components/interfaces';
import { apiEndpointDashboardSummary } from './components/endpoints';
import DashboardView from './components/display/dashboardView';
import { usePermissions } from '@/layout/context/permissionContext';

const Page = () => {
    const toast = useRef<Toast>(null);
    const router = useRouter();
    const { data: session } = useSession();
    const { permissions, loading: permissionsLoading, canView, activeRole } = usePermissions();

    const [state, setState] = useState<DashboardState>({
        load: false,
        summary: {
            arsipAktif: 0,
            tamuHariIni: 0,
            menungguDisposisi: 0,
            retensiExpired: 0
        },
        chartData: {
            labels: [],
            data: []
        },
        auditLogs: []
    });

    const [redirecting, setRedirecting] = useState(false);

    const fetchDashboardData = async () => {
        setState((p) => ({ ...p, load: true }));
        try {
            const res = await getData(apiEndpointDashboardSummary);
            const oData = res.data.data;
            setState((p) => ({
                ...p,
                summary: oData.summary,
                chartData: oData.chartMingguan,
                auditLogs: oData.auditLogs
            }));
        } catch (error: any) {
            const e = error?.response?.data || error;
            showError(toast, e?.message || 'Gagal memuat data dashboard');
        } finally {
            setState((p) => ({ ...p, load: false }));
        }
    };

    useEffect(() => {
        if (permissionsLoading) return;

        if (canView) {
            // Pengguna berhak melihat Dashboard Eksekutif
            fetchDashboardData();
        } else {
            // Pengguna TIDAK berhak melihat Dashboard: cari menu pertama yang diizinkan untuk peran ini
            const firstAllowedMenu = permissions.find(
                (p) =>
                    (p.hak_lihat === 1 || p.hak_lihat === true) &&
                    p.url &&
                    p.url !== '/' &&
                    p.url !== '/dashboard' &&
                    !p.url.startsWith('#')
            );

            if (firstAllowedMenu) {
                // Alihkan ke menu kerja operasional milik pengguna (misal: /buku_tamu/registrasi untuk Resepsionis)
                setRedirecting(true);
                router.replace(firstAllowedMenu.url);
            }
        }
    }, [permissionsLoading, canView, permissions, router]);

    // 1. Tampilkan spinner jika wewenang sedang diverifikasi atau sedang dialihkan ke menu lain
    if (permissionsLoading || redirecting) {
        return (
            <div className="flex flex-column align-items-center justify-content-center" style={{ minHeight: '60vh' }}>
                <ProgressSpinner style={{ width: '45px', height: '45px' }} strokeWidth="4" />
                <span className="text-600 mt-3 font-medium">
                    {redirecting ? 'Mengalihkan ke halaman kerja Anda...' : 'Memuat wewenang hak akses...'}
                </span>
            </div>
        );
    }

    // 2. Jika peran/pengguna TIDAK memiliki akses ke Dashboard dan BELUM memiliki menu apa pun (Zero-Trust)
    if (!canView) {
        const userName =
            session?.user?.name ||
            (session?.user as any)?.nama_lengkap ||
            (session?.user as any)?.nama_pengguna ||
            'Pengguna';
        const roleName = activeRole || (session?.user as any)?.role || 'Belum diatur';

        return (
            <div className="flex align-items-center justify-content-center p-4" style={{ minHeight: '70vh' }}>
                <Card
                    className="shadow-2 border-round-xl text-center"
                    style={{ maxWidth: '540px', width: '100%', borderTop: '4px solid #f59e0b' }}
                >
                    <div className="flex justify-content-center mb-3">
                        <div
                            className="flex align-items-center justify-content-center border-circle"
                            style={{
                                width: '70px',
                                height: '70px',
                                backgroundColor: '#fef3c7',
                                color: '#d97706'
                            }}
                        >
                            <i className="pi pi-shield text-3xl"></i>
                        </div>
                    </div>

                    <h2 className="text-900 font-bold text-2xl mb-2">Belum Memiliki Hak Akses</h2>
                    <p className="text-600 line-height-3 mb-4">
                        Halo <strong>{userName}</strong>, akun Anda berhasil masuk ke dalam sistem. Namun, Administrator
                        belum memberikan hak akses ke menu operasional mana pun.
                    </p>

                    <div className="surface-100 border-round p-3 text-left mb-4">
                        <div className="flex justify-content-between py-1 border-bottom-1 surface-border">
                            <span className="text-500 font-medium text-sm">Nama Pengguna:</span>
                            <span className="text-900 font-semibold text-sm">{userName}</span>
                        </div>
                        <div className="flex justify-content-between py-1">
                            <span className="text-500 font-medium text-sm">Peran Aktif:</span>
                            <span className="text-primary font-semibold text-sm">{roleName}</span>
                        </div>
                    </div>

                    <p className="text-500 text-xs mb-4">
                        Silakan hubungi Administrator untuk mengatur hak akses dan wewenang menu bagi akun Anda.
                    </p>

                    <div className="flex gap-2 justify-content-center">
                        <Button
                            label="Muat Ulang"
                            icon="pi pi-refresh"
                            className="p-button-outlined"
                            onClick={() => window.location.reload()}
                        />
                        <Button
                            label="Keluar (Logout)"
                            icon="pi pi-sign-out"
                            severity="danger"
                            onClick={() => signOut({ callbackUrl: '/auth/login' })}
                        />
                    </div>
                </Card>
            </div>
        );
    }

    // 3. Render Dashboard Eksekutif hanya jika berwenang
    return (
        <>
            <Toast ref={toast} position="top-right" />
            <DashboardView
                data={state.summary}
                chartData={state.chartData}
                auditLogs={state.auditLogs}
                isLoading={state.load}
            />
        </>
    );
};

export default Page;
