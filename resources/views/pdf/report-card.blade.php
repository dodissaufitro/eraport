<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Rapor Digital - E-Rapor Sekolah</title>
    <style>
        @page { margin: 18mm 16mm; }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 10pt;
            color: #1e293b;
            line-height: 1.4;
        }
        .page-break { page-break-after: always; }
        .header {
            border-bottom: 3px double #1e3a8a;
            padding-bottom: 10px;
            margin-bottom: 14px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 14pt;
            color: #1e3a8a;
            text-transform: uppercase;
        }
        .header p { margin: 2px 0; font-size: 8.5pt; color: #475569; }
        .title-box {
            text-align: center;
            margin: 10px 0 14px;
        }
        .title-box h2 {
            margin: 0;
            font-size: 12pt;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .meta-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
            font-size: 9.5pt;
        }
        .meta-table td { padding: 3px 4px; vertical-align: top; }
        .section-title {
            font-size: 10pt;
            font-weight: bold;
            color: #1e3a8a;
            margin: 12px 0 6px;
            text-transform: uppercase;
        }
        table.data {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
            font-size: 9pt;
        }
        table.data th, table.data td {
            border: 1px solid #94a3b8;
            padding: 5px 7px;
            vertical-align: top;
        }
        table.data th {
            background-color: #eff6ff;
            color: #1e3a8a;
            font-weight: bold;
            text-align: center;
        }
        .text-center { text-align: center; }
        .box-note {
            border: 1px solid #94a3b8;
            padding: 8px 10px;
            min-height: 36px;
            font-size: 9pt;
            background: #f8fafc;
        }
        .signatures {
            width: 100%;
            margin-top: 22px;
            font-size: 9.5pt;
        }
        .signatures td {
            width: 33.3%;
            text-align: center;
            vertical-align: top;
            padding: 4px;
        }
        .sign-space { height: 56px; }
        .qr-wrap {
            margin-top: 8px;
            text-align: center;
        }
        .qr-wrap svg { width: 72px; height: 72px; }
        .badge-status {
            display: inline-block;
            padding: 2px 8px;
            font-size: 8pt;
            background: #dbeafe;
            color: #1e40af;
            border-radius: 4px;
        }
    </style>
</head>
<body>
@foreach($items as $index => $item)
    @php
        $rc = $item['reportCard'];
        $school = $item['school'];
        $student = $rc->student;
    @endphp
    <div class="{{ $index < count($items) - 1 ? 'page-break' : '' }}">
        <div class="header">
            <h1>{{ $school->name }}</h1>
            <p>NPSN: {{ $school->npsn }} | {{ $school->address }}, {{ $school->city }}, {{ $school->province }}</p>
            <p>Telp: {{ $school->phone }} | Email: {{ $school->email }}</p>
        </div>

        <div class="title-box">
            <h2>Laporan Hasil Belajar (Rapor)</h2>
        </div>

        <table class="meta-table">
            <tr>
                <td width="18%">Nama Siswa</td>
                <td width="34%">: <strong>{{ $student->name }}</strong></td>
                <td width="18%">Kelas</td>
                <td width="30%">: {{ $rc->classroom->name }}</td>
            </tr>
            <tr>
                <td>NIS / NISN</td>
                <td>: {{ $student->nis }} / {{ $student->nisn ?? '-' }}</td>
                <td>Semester</td>
                <td>: {{ $rc->semester->name }} ({{ $rc->semester->semester_number }})</td>
            </tr>
            <tr>
                <td>Sekolah</td>
                <td>: {{ $school->name }}</td>
                <td>Tahun Ajaran</td>
                <td>: {{ $rc->schoolYear->name }}</td>
            </tr>
        </table>

        <div class="section-title">A. Nilai Akademik</div>
        <table class="data">
            <thead>
                <tr>
                    <th width="5%">No</th>
                    <th width="27%">Mata Pelajaran</th>
                    <th width="8%">KKM</th>
                    <th width="10%">Nilai</th>
                    <th width="10%">Predikat</th>
                    <th width="40%">Deskripsi Capaian Kompetensi</th>
                </tr>
            </thead>
            <tbody>
                @forelse($rc->subjects as $sIdx => $sub)
                    <tr>
                        <td class="text-center">{{ $sIdx + 1 }}</td>
                        <td>{{ $sub->subject_name }}</td>
                        <td class="text-center">{{ $sub->kkm }}</td>
                        <td class="text-center"><strong>{{ $sub->final_score ?? '-' }}</strong></td>
                        <td class="text-center">{{ $sub->predicate ?? '-' }}</td>
                        <td>{{ $sub->description ?? '-' }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="6" class="text-center">Belum ada data nilai mata pelajaran.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>

        <div class="section-title">B. Ekstrakurikuler</div>
        <table class="data">
            <thead>
                <tr>
                    <th width="5%">No</th>
                    <th width="30%">Kegiatan Ekstrakurikuler</th>
                    <th width="15%">Predikat</th>
                    <th width="50%">Keterangan</th>
                </tr>
            </thead>
            <tbody>
                @forelse($item['extracurriculars'] as $eIdx => $ex)
                    <tr>
                        <td class="text-center">{{ $eIdx + 1 }}</td>
                        <td>{{ $ex->extracurricular?->name }}</td>
                        <td class="text-center">{{ $ex->grade }}</td>
                        <td>{{ $ex->description ?? '-' }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="4" class="text-center">Tidak ada data ekstrakurikuler.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>

        <div class="section-title">C. Ketidakhadiran & Prestasi</div>
        <table class="data">
            <tr>
                <td width="30%">Sakit</td>
                <td width="20%">{{ $rc->sick_days }} hari</td>
                <td width="50%" rowspan="3">
                    <strong>Prestasi:</strong><br>
                    {{ $rc->achievements ?: '-' }}
                </td>
            </tr>
            <tr>
                <td>Izin</td>
                <td>{{ $rc->permission_days }} hari</td>
            </tr>
            <tr>
                <td>Tanpa Keterangan (Alpha)</td>
                <td>{{ $rc->absent_days }} hari</td>
            </tr>
        </table>

        <div class="section-title">D. Catatan Wali Kelas</div>
        <div class="box-note">
            {{ $item['waliNote'] ?: 'Terus tingkatkan semangat belajar dan kedisiplinan.' }}
        </div>

        @if($rc->promotion_status !== 'belum_ditentukan')
            <div style="margin-top: 8px; font-size: 9.5pt;">
                <strong>Keputusan:</strong>
                @if($rc->promotion_status === 'naik_kelas') Naik ke kelas berikutnya
                @elseif($rc->promotion_status === 'tinggal_kelas') Tinggal di kelas
                @elseif($rc->promotion_status === 'lulus') Lulus dari satuan pendidikan
                @endif
            </div>
        @endif

        <table class="signatures">
            <tr>
                <td>
                    Mengetahui,<br>Orang Tua/Wali
                    <div class="sign-space"></div>
                    <strong>( .............................. )</strong>
                </td>
                <td>
                    <div class="qr-wrap">
                        <img src="{{ $item['qrSvg'] }}" alt="QR" style="width: 72px; height: 72px;" />
                        <div style="font-size: 7.5pt; color: #475569;">Kode Verifikasi: {{ $rc->verification_code }}</div>
                    </div>
                </td>
                <td>
                    {{ $rc->issued_place }}, {{ $rc->issued_date?->translatedFormat('d F Y') ?? date('d F Y') }}<br>
                    Wali Kelas
                    <div class="sign-space"></div>
                    <strong>{{ $rc->homeroom_teacher_name ?? '-' }}</strong><br>
                    NIP. {{ $rc->homeroom_teacher_nip ?? '-' }}
                </td>
            </tr>
            <tr>
                <td colspan="3" style="padding-top: 14px;">
                    Mengetahui,<br>Kepala Sekolah
                    <div class="sign-space"></div>
                    <strong>{{ $rc->principal_name ?? $school->principal_name }}</strong><br>
                    NIP. {{ $rc->principal_nip ?? $school->principal_nip }}
                </td>
            </tr>
        </table>
    </div>
@endforeach
</body>
</html>
