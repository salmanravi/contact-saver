# Bulk Kontak ke VCF

Situs statis sederhana untuk mengubah data kontak massal menjadi file `.vcf` berdasarkan platform.

## Format input

Pilih platform terlebih dahulu. Setiap platform memiliki field yang berbeda, dan tiap baris mewakili satu kontak.

```text
Shopee:
Username
Kategori
ID Affiliate
Nama CM
Nomor HP

TikTok:
Username
Program
Kategori
Nama CM
Nomor HP

YouTube:
Username
UC ID
Nama CM
Nomor HP
```

Jika field pendukung seperti `program`, `kategori`, `ID Affiliate`, `UC ID`, atau `nama CM` hanya diisi satu baris, nilainya otomatis dipakai untuk semua kontak pada platform tersebut.

Anda juga bisa memilih pemisah nama kontak dari dropdown, misalnya `|`, `-`, `/`, koma, atau spasi.

## Cara pakai

1. Buka `index.html` di browser.
2. Pilih platform.
3. Paste data massal ke masing-masing textarea kolom.
4. Klik `Preview kontak`.
5. Klik `Download VCF`.

## Format nama kontak

Nama akan digabung otomatis mengikuti field platform yang aktif.
