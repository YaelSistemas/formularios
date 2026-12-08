<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Reporte de Asistencias</title>

    <style>
        @page {
            margin: 18px 16px;
        }
        * {
            box-sizing: border-box;
        }
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 7px;
            color: #111827;
            margin: 0;
        }
        .header {
            text-align: center;
            margin-bottom: 10px;
        }
        .title {
            font-size: 15px;
            font-weight: bold;
            margin: 0 0 4px 0;
        }
        .subtitle {
            font-size: 8px;
            color: #475569;
            margin: 0;
        }
        .summary {
            margin-bottom: 8px;
            font-size: 8px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }
        th, td {
            border: 1px solid #94a3b8;
            padding: 3px 2px;
            vertical-align: middle;
            word-wrap: break-word;
        }
        th {
            background: #e2e8f0;
            color: #0f172a;
            font-weight: bold;
            text-align: center;
        }
        td { text-align: center; }
        .employee { text-align: center; }
        .email {
            font-size: 6px;
            color: #475569;
            text-align: center;
        }
        .empty {
            text-align: center;
            padding: 14px;
            color: #64748b;
        }
        .nowrap { white-space: nowrap; }
        .hora-cdmx {
            display: block;
            margin-top: 2px;
            font-size: 6px;
            color: #64748b;
            white-space: nowrap;
        }
        .warning {
            color: #92400e;
            font-weight: bold;
        }
        /* Evita cortar cifras como +01:00:00 y 09:00:00. */
        .duration {
            white-space: nowrap;
            font-size: 6.5px;
            padding-left: 1px;
            padding-right: 1px;
        }
        /* Dividir avisos sólo entre palabras, nunca dentro de ellas. */
        .status-short {
            font-size: 6.2px;
            line-height: 1.2;
        }
        .status-short span {
            display: block;
            white-space: nowrap;
        }
        /* Encabezados centrados con saltos de línea controlados. */
        thead { display: table-header-group; }
        thead th {
            font-size: 6.8px;
            line-height: 1.25;
            padding: 5px 1px;
            vertical-align: middle;
            text-align: center;
            white-space: normal;
            word-wrap: normal;
        }
        .nowrap {
            font-size: 6.5px;
            padding-left: 1px;
            padding-right: 1px;
        }
        .employee, .email { word-wrap: break-word; }
        .cdmx-label { display: block; }
    </style>
</head>
<body>
    <div class="header">
        <div class="title">REPORTE DE ASISTENCIAS</div>
        <p class="subtitle">Generado: {{ $generatedAt }}</p>
    </div>

    <div class="summary">
        Total de registros: <strong>{{ $rows->count() }}</strong>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 4.5%;">Fecha</th>
                <th style="width: 9%;">Empleado</th>
                <th style="width: 4%;">Empresa<br>laboral</th>
                <th style="width: 4%;">Unidad</th>
                <th style="width: 4.5%;">Turno</th>
                <th style="width: 4%;">Entrada</th>
                <th style="width: 4%;">Inicio<br>comida</th>
                <th style="width: 4%;">Fin<br>comida</th>
                <th style="width: 4.5%;">Salida</th>
                <th style="width: 4.5%;">Presencia</th>
                <th style="width: 4.5%;">Comida</th>
                <th style="width: 4.5%;">Trabajado</th>
                <th style="width: 4.5%;">Adicional</th>
                <th style="width: 4%;">Estado<br>día</th>
                <th style="width: 4.5%;">Estado<br>entrada</th>
                <th style="width: 4.5%;">Estado<br>salida</th>
                <th style="width: 4.5%;">Estado<br>comida</th>
                <th style="width: 4.5%;">Jornada<br>requerida</th>
                <th style="width: 4.5%;">Estado<br>jornada</th>
                <th style="width: 3.5%;">Método</th>
                <th style="width: 4%;">Incidencia</th>
                <th style="width: 5.5%; font-size: 6px;">Observaciones<br>incidencia</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($rows as $row)
                <tr>
                    <td class="nowrap">{{ $row['fecha'] }}</td>
                    <td class="employee">
                        <strong>{{ $row['empleado'] }}</strong>
                        @if (!empty($row['correo']) && $row['correo'] !== '—')
                            <div class="email">{{ $row['correo'] }}</div>
                        @endif
                    </td>
                    <td>{{ $row['empresa'] }}</td>
                    <td>{{ $row['unidad'] }}</td>
                    <td>{{ $row['turno'] }}</td>
                    <td class="nowrap">
                        {{ $row['entrada'] }}
                        @if (!empty($row['entrada_cdmx']))
                            <span class="hora-cdmx">{{ $row['entrada_cdmx'] }}<span class="cdmx-label">CDMX</span></span>
                        @endif
                    </td>
                    <td class="nowrap">
                        {{ $row['inicio_comida'] }}
                        @if (!empty($row['inicio_comida_fecha']))
                            <span class="hora-cdmx warning">{{ $row['inicio_comida_fecha'] }}</span>
                            @if (($row['inicio_comida_dias'] ?? 0) > 0)
                                <span class="hora-cdmx warning">+{{ $row['inicio_comida_dias'] }} {{ $row['inicio_comida_dias'] === 1 ? 'día' : 'días' }}</span>
                            @endif
                        @endif
                        @if (!empty($row['inicio_comida_cdmx']))
                            @if (!empty($row['inicio_comida_fecha_cdmx']))
                                <span class="hora-cdmx">{{ $row['inicio_comida_fecha_cdmx'] }}</span>
                            @endif
                            <span class="hora-cdmx">{{ $row['inicio_comida_cdmx'] }}<span class="cdmx-label">CDMX</span></span>
                        @endif
                    </td>
                    <td class="nowrap">
                        {{ $row['fin_comida'] }}
                        @if (!empty($row['fin_comida_fecha']))
                            <span class="hora-cdmx warning">{{ $row['fin_comida_fecha'] }}</span>
                            @if (($row['fin_comida_dias'] ?? 0) > 0)
                                <span class="hora-cdmx warning">+{{ $row['fin_comida_dias'] }} {{ $row['fin_comida_dias'] === 1 ? 'día' : 'días' }}</span>
                            @endif
                        @endif
                        @if (!empty($row['fin_comida_cdmx']))
                            @if (!empty($row['fin_comida_fecha_cdmx']))
                                <span class="hora-cdmx">{{ $row['fin_comida_fecha_cdmx'] }}</span>
                            @endif
                            <span class="hora-cdmx">{{ $row['fin_comida_cdmx'] }}<span class="cdmx-label">CDMX</span></span>
                        @endif
                    </td>
                    <td class="nowrap">
                        {{ $row['salida'] }}
                        @if (!empty($row['salida_fecha']))
                            <span class="hora-cdmx warning">{{ $row['salida_fecha'] }}</span>
                            @if (($row['salida_dias'] ?? 0) > 0)
                                <span class="hora-cdmx warning">+{{ $row['salida_dias'] }} {{ $row['salida_dias'] === 1 ? 'día' : 'días' }}</span>
                            @endif
                        @endif
                        @if (!empty($row['salida_cdmx']))
                            @if (!empty($row['salida_fecha_cdmx']))
                                <span class="hora-cdmx">{{ $row['salida_fecha_cdmx'] }}</span>
                            @endif
                            <span class="hora-cdmx">{{ $row['salida_cdmx'] }}<span class="cdmx-label">CDMX</span></span>
                        @endif
                    </td>
                    <td class="nowrap">{{ $row['presencia'] }}</td>
                    <td class="{{ in_array($row['comida'], ['No registrada', 'Registro incompleto'], true) ? 'warning status-short' : 'duration' }}">
                        @if ($row['comida'] === 'No registrada')
                            <span>No</span><span>registrada</span>
                        @elseif ($row['comida'] === 'Registro incompleto')
                            <span>Registro</span><span>incompleto</span>
                        @else
                            {{ $row['comida'] }}
                        @endif
                    </td>
                    <td class="duration">{{ $row['trabajado'] }}</td>
                    <td class="duration {{ ($row['adicional'] ?? '—') !== '—' ? 'warning' : '' }}">{{ $row['adicional'] ?? '—' }}</td>
                    <td>{{ $row['estado_dia'] }}</td>
                    <td>{{ $row['estado_entrada'] }}</td>
                    <td class="{{ str_starts_with((string) ($row['estado_salida'] ?? ''), 'Registrada ') ? 'warning' : '' }}">{{ $row['estado_salida'] ?? '—' }}</td>
                    <td class="{{ in_array($row['estado_comida'], ['No registrada', 'Registro incompleto'], true) ? 'warning status-short' : '' }}">
                        @if ($row['estado_comida'] === 'No registrada')
                            <span>No</span><span>registrada</span>
                        @elseif ($row['estado_comida'] === 'Registro incompleto')
                            <span>Registro</span><span>incompleto</span>
                        @else
                            {{ $row['estado_comida'] }}
                        @endif
                    </td>
                    <td>{{ $row['jornada_requerida'] }}</td>
                    <td>{{ $row['estado_jornada'] }}</td>
                    <td>{{ $row['metodo_entrada'] }}</td>
                    <td>{{ $row['incidencia_tipo'] }}</td>
                    <td>{{ $row['incidencia_observaciones'] }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="22" class="empty">
                        No se encontraron registros con los filtros seleccionados.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
