<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Jadwal Piket Kelas - Piketin</title>
    <style>
        body { font-family: sans-serif; color: #140B2E; font-size: 12px; margin: 24px; }
        h1 { font-size: 20px; margin: 0 0 4px 0; }
        .meta { color: #555; margin-bottom: 18px; font-size: 12px; }
        .day-section { margin-bottom: 18px; page-break-inside: avoid; }
        .day-header { background-color: #1E1245; color: #FFFFFF; padding: 7px 10px; font-weight: bold; font-size: 13px; border: 1px solid #140B2E; }
        .day-header span { color: #B8FF1F; font-weight: normal; font-size: 11px; margin-left: 8px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #140B2E; padding: 6px 10px; text-align: left; }
        th { background-color: #B8FF1F; font-weight: bold; }
        tr:nth-child(even) td { background-color: #F8F7FC; }
        .empty { text-align: center; color: #666; padding: 12px; }
    </style>
</head>
<body>
    <h1>Jadwal Piket Kelas</h1>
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
                <span>Jam {{ substr($group->duty_time, 0, 5) }}</span>
            </div>
            <table>
                <thead>
                    <tr>
                        <th style="width: 36px;">No</th>
                        <th>Nama Siswa</th>
                        <th>Job / Tugas</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse($group->members as $idx => $member)
                        <tr>
                            <td>{{ $idx + 1 }}</td>
                            <td>{{ $member->student?->name ?? '-' }}</td>
                            <td>{{ $member->job }}</td>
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
