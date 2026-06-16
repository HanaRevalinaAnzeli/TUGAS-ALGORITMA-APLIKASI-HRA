import React, { useState, useEffect } from 'react';
import { Mahasiswa, Admin } from './models/User';
import { 
    validasiMahasiswa, 
    bubbleSort, 
    insertionSort, 
    selectionSort, 
    linearSearch, 
    binarySearch 
} from './utils/Algorithms';

// Gaya Desain UI Dashboard Modern (Mendukung Otomatis Flex & Mobile)
const styles = {
    body: { backgroundColor: '#f8fafc', color: '#1e293b', fontFamily: '"Inter", sans-serif', minHeight: '100vh', margin: 0 },
    card: { backgroundColor: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)', padding: '20px' },
    input: { width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', boxSizing: 'border-box' },
    btnPrimary: { backgroundColor: '#059669', color: '#ffffff', padding: '10px 16px', borderRadius: '8px', border: 'none', fontWeight: '500', cursor: 'pointer', width: '100%' },
    btnSecondary: { backgroundColor: '#64748b', color: '#ffffff', padding: '10px 16px', borderRadius: '8px', border: 'none', fontWeight: '500', cursor: 'pointer' },
    badge: { padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: '600' }
};

function App() {
    // State untuk mendeteksi ukuran layar HP secara real-time
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // State Auth (KOSONG DI AWAL, WAJIB DIKETIK MANUAL)
    const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('currentUser')) || null);
    const [authUsername, setAuthUsername] = useState('');
    const [authPassword, setAuthPassword] = useState('');
    const [authError, setAuthError] = useState('');

    // State Database & Form
    const [mahasiswaList, setMahasiswaList] = useState([]);
    const [nim, setNim] = useState('');
    const [nama, setNama] = useState('');
    const [email, setEmail] = useState('');
    const [jurusan, setJurusan] = useState(''); 
    const [ipk, setIpk] = useState('');
    
    const [editMode, setEditMode] = useState(false);
    const [oldNim, setOldNim] = useState('');

    // State Search & Sort
    const [searchQuery, setSearchQuery] = useState('');
    const [searchKey, setSearchKey] = useState('nama');
    const [searchMethod, setSearchMethod] = useState('linear');
    const [sortKey, setSortKey] = useState('nim');
    const [sortMethod, setSortMethod] = useState('bubble');

    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // Load Data LocalStorage + Injeksi 10 Data Dummy Otomatis jika kosong
    useEffect(() => {
        const stored = localStorage.getItem('db_mahasiswa');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                setMahasiswaList(parsed.map(m => new Mahasiswa(m._nim, m._username, m._email, m._jurusan, m._ipk)));
            } catch (e) { 
                console.error("Gagal memuat database."); 
            }
        } else {
            const dataDummy = [
                new Mahasiswa("2010114001", "Ahmad Fauzi", "ahmad.fauzi@kampus.com", "Teknik Informatika", 3.85),
                new Mahasiswa("2010114002", "Siti Aminah", "siti.aminah@kampus.com", "Sistem Informasi", 3.42),
                new Mahasiswa("2010114003", "Budi Santoso", "budi.santoso@kampus.com", "Teknik Informatika", 2.95),
                new Mahasiswa("2010114004", "Citra Lestari", "citra.lestari@kampus.com", "Manajemen Bisnis", 3.91),
                new Mahasiswa("2010114005", "Dedi Kurniawan", "dedi.kurniawan@kampus.com", "Teknik Elektro", 3.10),
                new Mahasiswa("2010114006", "Eka Putri", "eka.putri@kampus.com", "Akuntansi", 3.67),
                new Mahasiswa("2010114007", "Fajar Hidayat", "fajar.hidayat@kampus.com", "Sistem Informasi", 3.55),
                new Mahasiswa("2010114008", "Gita Permata", "gita.permata@kampus.com", "Ilmu Komunikasi", 3.78),
                new Mahasiswa("2010114009", "Hendra Wijaya", "hendra.wijaya@kampus.com", "Teknik Informatika", 2.88),
                new Mahasiswa("2010114010", "Indah Sari", "indah.sari@kampus.com", "Sastra Inggris", 3.60)
            ];
            setMahasiswaList(dataDummy);
            localStorage.setItem('db_mahasiswa', JSON.stringify(dataDummy));
        }
    }, []);

    const simpanKeDatabase = (data) => {
        localStorage.setItem('db_mahasiswa', JSON.stringify(data));
    };

    const eksporFileJson = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(mahasiswaList));
        const dlAnchor = document.createElement('a');
        dlAnchor.setAttribute("href", dataStr);
        dlAnchor.setAttribute("download", "database_mahasiswa.json");
        dlAnchor.click();
    };

    // LOGIKA PENGECEKAN LOGIN HARUS 'admin' & 'admin'
    const handleAuth = (e) => {
        e.preventDefault();
        setAuthError('');

        if (authUsername === 'admin' && authPassword === 'admin') {
            const sesiUser = new Admin(authUsername, 'admin@kampus.com', authPassword);
            setCurrentUser(sesiUser);
            localStorage.setItem('currentUser', JSON.stringify(sesiUser));
            setAuthUsername('');
            setAuthPassword('');
        } else {
            setAuthError('Username atau Password salah!');
        }
    };

    const handleSimpanMahasiswa = (e) => {
        e.preventDefault();
        setErrorMsg(''); setSuccessMsg('');
        try {
            validasiMahasiswa(nim, nama, email, ipk);
            if (editMode) {
                const updated = mahasiswaList.map(m => m.nim === oldNim ? new Mahasiswa(nim, nama, email, jurusan, ipk) : m);
                setMahasiswaList(updated);
                simpanKeDatabase(updated);
                setEditMode(false);
                setSuccessMsg("Data mahasiswa berhasil diperbarui.");
            } else {
                if (mahasiswaList.some(m => m.nim === nim)) throw new Error("NIM sudah terdaftar!");
                const baru = new Mahasiswa(nim, nama, email, jurusan, ipk);
                const updated = [...mahasiswaList, baru];
                setMahasiswaList(updated);
                simpanKeDatabase(updated);
                setSuccessMsg("Mahasiswa berhasil ditambahkan.");
            }
            setNim(''); setNama(''); setEmail(''); setJurusan(''); setIpk('');
            window.scrollTo({ top: isMobile ? 550 : 0, behavior: 'smooth' });
        } catch (err) { setErrorMsg(err.message); }
    };

    const handleHapus = (targetNim) => {
        if (confirm("Hapus data ini secara permanen?")) {
            const updated = mahasiswaList.filter(m => m.nim !== targetNim);
            setMahasiswaList(updated);
            simpanKeDatabase(updated);
            setSuccessMsg("Data berhasil dihapus.");
        }
    };

    // Engine Sorting & Searching
    let finalData = [...mahasiswaList];
    if (sortMethod === 'bubble') finalData = bubbleSort(finalData, sortKey);
    if (sortMethod === 'insertion') finalData = insertionSort(finalData, sortKey);
    if (sortMethod === 'selection') finalData = selectionSort(finalData, sortKey);

    if (searchQuery.trim() !== '') {
        if (searchMethod === 'linear') {
            finalData = linearSearch(finalData, searchKey, searchQuery);
        } else {
            const sortedSearch = bubbleSort(finalData, searchKey);
            finalData = binarySearch(sortedSearch, searchKey, searchQuery);
        }
    }

    // --- VIEW LOGIN (BERSIH & MINIMALIS) ---
    if (!currentUser) {
        return (
            <div style={{ ...styles.body, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
                <div style={{ ...styles.card, width: '100%', maxWidth: '400px', boxSizing: 'border-box' }}>
                    <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                        <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#0f172a', margin: '0 0 6px 0' }}>Akses Sistem</h2>
                        <p style={{ color: '#64748b', margin: 0, fontSize: '13px' }}>Sistem Informasi Data Mahasiswa</p>
                    </div>

                    {/* Alert jika salah ketik credential login */}
                    {authError && (
                        <div style={{ backgroundColor: '#fef2f2', color: '#dc2626', padding: '10px', borderRadius: '8px', fontSize: '13px', marginBottom: '14px', fontWeight: '500' }}>
                            ❌ {authError}
                        </div>
                    )}

                    <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>Username</label>
                            <input type="text" style={styles.input} value={authUsername} onChange={e => setAuthUsername(e.target.value)} placeholder="Ketik username..." required />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '4px' }}>Password</label>
                            <input type="password" style={styles.input} value={authPassword} onChange={e => setAuthPassword(e.target.value)} placeholder="Ketik password..." required />
                        </div>
                        <button type="submit" style={{ ...styles.btnPrimary, backgroundColor: '#0f172a', padding: '12px', marginTop: '6px' }}>Masuk Sistem</button>
                    </form>
                </div>
            </div>
        );
    }

    // --- VIEW DASHBOARD CORE (FULL RESPONSIVE) ---
    return (
        <div style={styles.body}>
            {/* Navbar / Header Responsive */}
            <header style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: isMobile ? '16px' : '16px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '8px', height: '20px', backgroundColor: '#059669', borderRadius: '3px' }}></div>
                    <h1 style={{ margin: 0, fontSize: '16px', fontWeight: '700' }}>Data Mahasiswa</h1>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {!isMobile && <span style={{ fontSize: '13px', color: '#475569' }}>Operator: <strong>{currentUser.username}</strong></span>}
                    <button onClick={() => { setCurrentUser(null); localStorage.removeItem('currentUser'); }} style={{ ...styles.btnSecondary, backgroundColor: '#ef4444', padding: '6px 10px', fontSize: '12px' }}>Keluar</button>
                </div>
            </header>

            {/* Container Utama */}
            <main style={{ padding: isMobile ? '16px' : '32px', maxWidth: '1400px', margin: '0 auto' }}>
                {errorMsg && <div style={{ backgroundColor: '#fef2f2', color: '#dc2626', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: '500' }}>⚠️ {errorMsg}</div>}
                {successMsg && <div style={{ backgroundColor: '#f0fdf4', color: '#16a34a', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: '500' }}>✓ {successMsg}</div>}

                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '24px', alignItems: 'flex-start' }}>
                    
                    {/* SISI INPUT FORM */}
                    <div style={{ width: '100%', flex: isMobile ? 'none' : '1', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <div style={styles.card}>
                            <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: '700' }}>
                                {editMode ? "⚙️ Edit Data" : "📝 Tambah Mahasiswa"}
                            </h3>
                            <form onSubmit={handleSimpanMahasiswa} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div>
                                    <label style={{ fontSize: '12px', fontWeight: '500', display: 'block', marginBottom: '4px' }}>NIM</label>
                                    <input type="text" style={styles.input} value={nim} onChange={e => setNim(e.target.value)} placeholder="Angka 8-12 digit" required disabled={editMode} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '12px', fontWeight: '500', display: 'block', marginBottom: '4px' }}>Nama Lengkap</label>
                                    <input type="text" style={styles.input} value={nama} onChange={e => setNama(e.target.value)} placeholder="Nama Lengkap" required />
                                </div>
                                <div>
                                    <label style={{ fontSize: '12px', fontWeight: '500', display: 'block', marginBottom: '4px' }}>Email</label>
                                    <input type="email" style={styles.input} value={email} onChange={e => setEmail(e.target.value)} placeholder="email@kampus.com" required />
                                </div>
                                <div>
                                    <label style={{ fontSize: '12px', fontWeight: '500', display: 'block', marginBottom: '4px' }}>Program Studi</label>
                                    <input type="text" style={styles.input} value={jurusan} onChange={e => setJurusan(e.target.value)} placeholder="Ketik Program Studi Manual" required />
                                </div>
                                <div>
                                    <label style={{ fontSize: '12px', fontWeight: '500', display: 'block', marginBottom: '4px' }}>IPK</label>
                                    <input type="number" step="0.01" style={styles.input} value={ipk} onChange={e => setIpk(e.target.value)} placeholder="0.00 - 4.00" required />
                                </div>
                                <button type="submit" style={styles.btnPrimary}>
                                    {editMode ? "Simpan Perubahan" : "Tambahkan Data"}
                                </button>
                                {editMode && <button type="button" onClick={() => { setEditMode(false); setNim(''); setNama(''); setEmail(''); setJurusan(''); setIpk(''); }} style={{ ...styles.btnSecondary, width: '100%', marginTop: '6px' }}>Batal</button>}
                            </form>
                        </div>

                        <div style={{ ...styles.card, backgroundColor: '#f1f5f9', padding: '16px' }}>
                            <h4 style={{ margin: '0 0 4px 0', fontSize: '13px', fontWeight: '700' }}>💾 Backup Basis Data</h4>
                            <button onClick={eksporFileJson} style={{ ...styles.btnSecondary, backgroundColor: '#475569', fontSize: '12px', width: '100%', marginTop: '8px' }}>Unduh File .json</button>
                        </div>
                    </div>

                    {/* SISI TABEL / DATA CARDS */}
                    <div style={{ width: '100%', flex: isMobile ? 'none' : '2.5', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        
                        {/* Box Kontrol Pencarian & Sorting */}
                        <div style={{ ...styles.card, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '10px' }}>
                                <input type="text" placeholder="Cari data..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={styles.input} />
                                <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                                    <select style={styles.input} value={searchKey} onChange={e => setSearchKey(e.target.value)}>
                                        <option value="nama">Nama</option>
                                        <option value="nim">NIM</option>
                                    </select>
                                    <select style={styles.input} value={searchMethod} onChange={e => setSearchMethod(e.target.value)}>
                                        <option value="linear">Sequential</option>
                                        <option value="binary">Binary</option>
                                    </select>
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', gap: '10px', borderTop: '1px solid #f1f5f9', paddingTop: '10px', fontSize: '13px' }}>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                                    <span style={{ color: '#64748b' }}>Urut:</span>
                                    <select style={{ ...styles.input, width: 'auto', padding: '4px 8px' }} value={sortKey} onChange={e => setSortKey(e.target.value)}>
                                        <option value="nim">NIM</option>
                                        <option value="ipk">IPK</option>
                                    </select>
                                    <span style={{ color: '#64748b' }}>Metode:</span>
                                    <select style={{ ...styles.input, width: 'auto', padding: '4px 8px' }} value={sortMethod} onChange={e => setSortMethod(e.target.value)}>
                                        <option value="bubble">Bubble</option>
                                        <option value="insertion">Insertion</option>
                                        <option value="selection">Selection</option>
                                    </select>
                                </div>
                                <span style={{ color: '#64748b', alignSelf: 'flex-end' }}>Total: <strong>{finalData.length}</strong> data</span>
                            </div>
                        </div>

                        {/* REPRESENTASI STRUKTUR DATA ARRAY */}
                        {isMobile ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
                                {finalData.length > 0 ? (
                                    finalData.map((m) => (
                                        <div key={m.nim} style={{ ...styles.card, borderLeft: `5px solid ${m.ipk >= 3.5 ? '#059669' : '#b45309'}`, padding: '16px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                <span style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>{m.nama}</span>
                                                <span style={{ ...styles.badge, backgroundColor: m.ipk >= 3.5 ? '#e0f2fe' : '#fef3c7', color: m.ipk >= 3.5 ? '#0369a1' : '#b45309' }}>IPK: {m.ipk.toFixed(2)}</span>
                                            </div>
                                            <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#475569' }}><strong>NIM:</strong> {m.nim}</p>
                                            <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#475569' }}><strong>Prodi:</strong> {m.jurusan}</p>
                                            <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: '#64748b' }}>{m.email}</p>
                                            <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                                                <button onClick={() => { setOldNim(m.nim); setNim(m.nim); setNama(m.nama); setEmail(m.email); setJurusan(m.jurusan); setIpk(m.ipk); setEditMode(true); window.scrollTo({top: 0, behavior: 'smooth'}); }} style={{ flex: 1, backgroundColor: '#f1f5f9', border: 'none', padding: '8px', borderRadius: '6px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>Edit</button>
                                                <button onClick={() => handleHapus(m.nim)} style={{ flex: 1, backgroundColor: '#fef2f2', border: 'none', color: '#ef4444', padding: '8px', borderRadius: '6px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>Hapus</button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div style={{ ...styles.card, textAlign: 'center', color: '#94a3b8', padding: '24px' }}>Data tidak ditemukan.</div>
                                )}
                            </div>
                        ) : (
                            <div style={{ ...styles.card, padding: '0px', overflow: 'hidden' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                            <th style={{ padding: '16px 20px', color: '#475569' }}>NIM</th>
                                            <th style={{ padding: '16px 20px', color: '#475569' }}>Nama</th>
                                            <th style={{ padding: '16px 20px', color: '#475569' }}>Email</th>
                                            <th style={{ padding: '16px 20px', color: '#475569' }}>Program Studi</th>
                                            <th style={{ padding: '16px 20px', color: '#475569' }}>IPK</th>
                                            <th style={{ padding: '16px 20px', color: '#475569' }}>Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {finalData.length > 0 ? (
                                            finalData.map((m) => (
                                                <tr key={m.nim} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                    <td style={{ padding: '16px 20px', fontWeight: '600' }}>{m.nim}</td>
                                                    <td style={{ padding: '16px 20px', fontWeight: '500' }}>{m.nama}</td>
                                                    <td style={{ padding: '16px 20px', color: '#64748b' }}>{m.email}</td>
                                                    <td style={{ padding: '16px 20px' }}><span style={{ ...styles.badge, backgroundColor: '#e0f2fe', color: '#0369a1' }}>{m.jurusan}</span></td>
                                                    <td style={{ padding: '16px 20px', fontWeight: '700', color: m.ipk >= 3.5 ? '#047857' : '#b45309' }}>{m.ipk.toFixed(2)}</td>
                                                    <td style={{ padding: '16px 20px' }}>
                                                        <button onClick={() => { setOldNim(m.nim); setNim(m.nim); setNama(m.nama); setEmail(m.email); setJurusan(m.jurusan); setIpk(m.ipk); setEditMode(true); }} style={{ backgroundColor: '#f1f5f9', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', marginRight: '6px' }}>Edit</button>
                                                        <button onClick={() => handleHapus(m.nim)} style={{ backgroundColor: '#fef2f2', border: 'none', color: '#ef4444', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer' }}>Hapus</button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr><td colSpan="6" style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>Data tidak ditemukan.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                </div>
            </main>
        </div>
    );
}

export default App;