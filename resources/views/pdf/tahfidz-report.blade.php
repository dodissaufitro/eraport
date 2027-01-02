<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Rapor Tahfidz - {{ $student->name }}</title>
    <style>
        @page { margin: 14mm 15mm; }
        body {
            font-family: 'DejaVu Serif', Georgia, serif;
            font-size: 10pt;
            color: #000;
            line-height: 1.3;
        }
        .header-table {
            width: 100%;
            border-collapse: collapse;
            border-bottom: 1.5px solid #000;
            margin-bottom: 10px;
        }
        .header-table td {
            vertical-align: middle;
            padding-bottom: 6px;
        }
        .header-title {
            text-align: center;
            font-weight: bold;
            font-size: 10.5pt;
            line-height: 1.35;
        }
        .meta-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
            font-size: 9.5pt;
        }
        .meta-table td {
            padding: 1.5px 2px;
            vertical-align: top;
        }
        .juz-label {
            font-weight: bold;
            font-size: 9pt;
            margin: 6px 0 2px;
            page-break-after: avoid;
        }
        .juz-block-keep {
            page-break-inside: avoid;
        }
        table.tahfidz {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
            margin-bottom: 6px;
            font-size: 8.5pt;
            page-break-inside: auto;
        }
        table.tahfidz thead {
            display: table-header-group;
            page-break-inside: avoid;
        }
        table.tahfidz tr {
            page-break-inside: avoid;
        }
        table.tahfidz th,
        table.tahfidz td {
            border: 1px solid #000;
            padding: 2px 5px;
            word-wrap: break-word;
        }
        table.tahfidz th {
            background-color: #9BC2E6;
            font-weight: bold;
            text-align: center;
            vertical-align: middle;
            font-size: 8.5pt;
        }
        .text-center { text-align: center; }
        .avg-row td {
            font-weight: bold;
            text-align: center;
            padding: 3px 6px;
        }
        table.note-box {
            width: 100%;
            border-collapse: collapse;
            margin-top: 12px;
            font-size: 9.5pt;
            page-break-inside: avoid;
        }
        table.note-box th {
            border: 1px solid #000;
            background-color: #D9D9D9;
            padding: 3px 8px;
            text-align: center;
            font-weight: bold;
        }
        table.note-box td {
            border: 1px solid #000;
            padding: 8px 12px;
            text-align: center;
            font-style: italic;
            line-height: 1.45;
        }
        table.sign-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 22px;
            font-size: 9.5pt;
            page-break-inside: avoid;
        }
        table.sign-table td {
            width: 50%;
            text-align: center;
            vertical-align: top;
        }
        .sign-space { height: 52px; }
    </style>
</head>
<body>
    <table class="header-table">
        <tr>
            <td width="16%" style="text-align: left;">
                @if($logoBase64)
                    <img src="{{ $logoBase64 }}" alt="Logo" style="height: 58px; width: auto;">
                @endif
            </td>
            <td width="84%" class="header-title">
                YAYASAN SHAHIBUL QUR'AN WA SUNNAH<br>
                {{ strtoupper($school->name) }}<br>
                NILAI PENILAIAN TAHFIDZ AKHIR SEMESTER {{ $semesterRoman }}<br>
                TAHUN PELAJARAN {{ $activeYear?->name ?? date('Y').'/'.(date('Y') + 1) }}
            </td>
        </tr>
    </table>

    <table class="meta-table">
        <tr>
            <td width="15%">Nama Santri</td>
            <td width="40%">: {{ strtoupper($student->name) }}</td>
            <td width="18%">Semester</td>
            <td width="27%">: {{ $semesterRoman }} ({{ $semesterLabel }})</td>
        </tr>
        <tr>
            <td>Kelas</td>
            <td>: {{ $classroom?->name ?? '-' }}</td>
            <td>Tahun Pelajaran</td>
            <td>: {{ $activeYear?->name ?? '-' }}</td>
        </tr>
    </table>

    @forelse($groupedByJuz as $juz => $rows)
        @php
            $juzAvg = $rows->avg('nilai') ?? 0;
        @endphp
        <div class="{{ $rows->count() <= 18 ? 'juz-block-keep' : '' }}">
            <div class="juz-label">JUZ {{ $juz }}</div>
            <table class="tahfidz">
                <colgroup>
                    <col style="width: 6%;">
                    <col style="width: 38%;">
                    <col style="width: 15%;">
                    <col style="width: 15%;">
                    <col style="width: 14%;">
                    <col style="width: 12%;">
                </colgroup>
                <thead>
                    <tr>
                        <th rowspan="2">NO</th>
                        <th rowspan="2">NAMA SURAT<br>AL - QUR'AN</th>
                        <th colspan="3">KRITERIA PENILAIAN</th>
                        <th rowspan="2">NILAI</th>
                    </tr>
                    <tr>
                        <th>KELANCARAN</th>
                        <th>MAKHRAJ</th>
                        <th>TAJWID</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($rows as $idx => $r)
                        <tr>
                            <td class="text-center">{{ $idx + 1 }}</td>
                            <td>{{ $r->surah_name }}</td>
                            <td class="text-center">{{ rtrim(rtrim(number_format($r->kelancaran, 2, ',', '.'), '0'), ',') }}</td>
                            <td class="text-center">{{ rtrim(rtrim(number_format($r->makhraj, 2, ',', '.'), '0'), ',') }}</td>
                            <td class="text-center">{{ rtrim(rtrim(number_format($r->tajwid, 2, ',', '.'), '0'), ',') }}</td>
                            <td class="text-center">{{ rtrim(rtrim(number_format($r->nilai, 2, ',', '.'), '0'), ',') }}</td>
                        </tr>
                    @endforeach
                    <tr class="avg-row">
                        <td colspan="5">NILAI RATA-RATA</td>
                        <td>{{ number_format($juzAvg, 2, ',', '.') }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    @empty
        <table class="tahfidz">
            <tr>
                <td class="text-center" style="padding: 18px;">Belum ada data penilaian Tahfidz pada semester ini.</td>
            </tr>
        </table>
    @endforelse

    <table class="note-box">
        <thead>
            <tr>
                <th>CATATAN GURU</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>
                    {{ $note?->teacher_note ?: 'Alhamdulillaah, hafalan santri berkembang dengan baik. Terus istiqamah dalam murajaah dan menjaga hukum tajwid.' }}
                </td>
            </tr>
        </tbody>
    </table>

    <table class="sign-table">
        <tr>
            <td>
                <br>
                Orang Tua/Wali
                <div class="sign-space"></div>
                <strong>(.............................)</strong>
            </td>
            <td>
                {{ $note?->issued_place ?: ($school->city ?? 'Surau Kamba') }}, {{ ($note?->issued_date ?? now())->translatedFormat('d F Y') }}<br>
                Guru Tahfidz
                <div class="sign-space"></div>
                <strong>{{ $note?->teacher?->name ?? 'Guru Tahfidz' }}</strong>
            </td>
        </tr>
    </table>
</body>
</html>
