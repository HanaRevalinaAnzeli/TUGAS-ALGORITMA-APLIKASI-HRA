// Validasi Input menggunakan Regular Expression (Regex) & Try-Catch Exception
export const validasiMahasiswa = (nim, nama, email, ipk) => {
    const nimRegex = /^[0-9]{8,12}$/; 
    const namaRegex = /^[a-zA-Z\s]{3,50}$/; 
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 

    if (!nimRegex.test(nim)) {
        throw new Error("NIM tidak valid. Harus berupa angka 8 sampai 12 digit!");
    }
    if (!namaRegex.test(nama)) {
        throw new Error("Nama tidak valid. Gunakan huruf saja (3-50 karakter)!");
    }
    if (!emailRegex.test(email)) {
        throw new Error("Format alamat Email salah!");
    }
    if (isNaN(ipk) || ipk < 0 || ipk > 4.0) {
        throw new Error("Nilai IPK harus berupa angka desimal di antara 0.00 hingga 4.00!");
    }
    return true;
};

// --- ALGORITMA SORTING (PENGURUTAN) ---

// Bubble Sort
export const bubbleSort = (array, key) => {
    let arr = [...array]; // Manipulasi pointer/referensi salinan array
    let n = arr.length;
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            if (arr[j][key] > arr[j + 1][key]) {
                let temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
    return arr;
};

// Insertion Sort
export const insertionSort = (array, key) => {
    let arr = [...array];
    for (let i = 1; i < arr.length; i++) {
        let current = arr[i];
        let j = i - 1;
        while (j >= 0 && arr[j][key] > current[key]) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = current;
    }
    return arr;
};

// Selection Sort
export const selectionSort = (array, key) => {
    let arr = [...array];
    for (let i = 0; i < arr.length - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < arr.length; j++) {
            if (arr[j][key] < arr[minIdx][key]) minIdx = j;
        }
        let temp = arr[minIdx];
        arr[minIdx] = arr[i];
        arr[i] = temp;
    }
    return arr;
};

// --- ALGORITMA SEARCHING (PENCARIAN) ---

// Linear / Sequential Search
export const linearSearch = (array, key, query) => {
    let hasil = [];
    for (let i = 0; i < array.length; i++) {
        if (String(array[i][key]).toLowerCase().includes(query.toLowerCase())) {
            hasil.push(array[i]);
        }
    }
    return hasil;
};

// Binary Search (Data wajib di-sort terlebih dahulu)
export const binarySearch = (sortedArray, key, query) => {
    let left = 0;
    let right = sortedArray.length - 1;
    query = query.toLowerCase();

    while (left <= right) {
        let mid = Math.floor((left + right) / 2);
        let midVal = String(sortedArray[mid][key]).toLowerCase();

        if (midVal === query) {
            return [sortedArray[mid]]; 
        }
        if (midVal < query) left = mid + 1;
        else right = mid - 1;
    }
    return []; 
};