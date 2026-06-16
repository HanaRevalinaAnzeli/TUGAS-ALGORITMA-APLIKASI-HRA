// Base Class: Representasi pengguna umum (Pewarisan & Enkapsulasi)
export class Pengguna {
    constructor(username, email, role) {
        this._username = username; // Protected-like property
        this._email = email;
        this.role = role;
    }

    get username() { return this._username; }
    get email() { return this._email; }

    // Polimorfisme: Akan dioverride di child class
    tampilkanProfil() {
        return `Pengguna: ${this._username} (${this.role})`;
    }
}

// Child Class: Admin untuk fitur Login/Register
export class Admin extends Pengguna {
    constructor(username, email, password) {
        super(username, email, 'ADMIN');
        this.password = password; 
    }

    tampilkanProfil() {
        return `Administrator: ${this.username}`;
    }
}

// Child Class: Mahasiswa sebagai entitas data utama
export class Mahasiswa extends Pengguna {
    constructor(nim, nama, email, jurusan, ipk) {
        super(nama, email, 'MAHASISWA');
        this._nim = nim;
        this._jurusan = jurusan;
        this._ipk = parseFloat(ipk);
    }

    // Getter & Setter
    get nim() { return this._nim; }
    set nim(value) { this._nim = value; }
    
    get nama() { return this._username; }
    set nama(value) { this._username = value; }

    get jurusan() { return this._jurusan; }
    set jurusan(value) { this._jurusan = value; }

    get ipk() { return this._ipk; }
    set ipk(value) { this._ipk = parseFloat(value); }

    // Override Polimorfisme
    tampilkanProfil() {
        return `Mahasiswa Aktif: ${this.nama} [NIM: ${this._nim}]`;
    }
}