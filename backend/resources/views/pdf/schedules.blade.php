<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Jadwal Piket Kelas - Piketin</title>
    <style>
        @page { margin: 18px 20px; }
        body { font-family: sans-serif; color: #140B2E; font-size: 11px; margin: 0; }
        h1 { font-size: 18px; margin: 0 0 3px 0; }
        .meta { color: #555; margin-bottom: 14px; font-size: 11px; }
        .day-section { margin-bottom: 14px; page-break-inside: avoid; }
        .day-header { background-color: #1E1245; color: #FFFFFF; padding: 6px 10px; font-weight: bold; font-size: 12px; border: 1px solid #140B2E; }
        .day-header span { color: #B8FF1F; font-weight: normal; font-size: 10px; margin-left: 8px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #140B2E; padding: 5px 8px; text-align: left; }
        th { background-color: #B8FF1F; font-weight: bold; }
        tr:nth-child(even) td { background-color: #F8F7FC; }
        .badge-ketua { font-weight: bold; color: #1E1245; }
        .empty { text-align: center; color: #666; padding: 10px; }
    </style>
</head>
<body>
    <h1>Jadwal Piket Kelas (Senin &ndash; Jumat)</h1>
    <div class="meta">
        {{ $classSetting?->class_name ?? 'Piketin' }}
        @if($classSetting?->school_year)
            &middot; Tahun Ajaran {{ $classSetting->school_year }}
        @endif
    </div>

    @forelse($groups as $group)
        <div class="day-section">
            <div class="day-header">
                {{ $group->day }} &mdash; {{ $group->group_name }}
                <span>Jam {{ substr($group->duty_time, 0, 5) }} WIB</span>
            </div>
            <table>
                <thead>
                    <tr>
                        <th style="width: 34px;">No</th>
                        <th>Nama Siswa</th>
                        <th style="width: 110px;">Jabatan</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($group->members as $idx => $member)
                        <tr>
                            <td>{{ $idx + 1 }}</td>
                            <td>{{ $member->student?->name ?? '-' }}</td>
                            <td class="{{ $member->role === 'Ketua' ? 'badge-ketua' : '' }}">{{ $member->role }}</td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="3" class="empty">Belum ada anggota di kelompok ini.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    @empty
        <p class="empty">Belum ada jadwal piket aktif.</p>
    @endforelse
</body>
</html>
