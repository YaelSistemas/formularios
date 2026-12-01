<?php

namespace App\Support\Asistencias;

use App\Models\Turno;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;

/**
 * Lee la configuración efectiva de un turno para una fecha determinada.
 * Sin versión específica mantiene exactamente el comportamiento anterior.
 */
final class HorarioSemanalTurno
{
    private const DIAS = [
        1 => 'lunes', 2 => 'martes', 3 => 'miercoles', 4 => 'jueves',
        5 => 'viernes', 6 => 'sabado', 7 => 'domingo',
    ];

    public static function paraFecha(Turno $turno, CarbonInterface|string $fecha): array
    {
        $dia = $fecha instanceof CarbonInterface
            ? CarbonImmutable::instance($fecha)
            : CarbonImmutable::parse($fecha, 'America/Mexico_City');
        $numero = $dia->dayOfWeekIso;
        $nombre = self::DIAS[$numero];

        $version = DB::table('turno_horarios_semanales')
            ->where('turno_id', $turno->id)
            ->where('dia_semana', $numero)
            ->whereDate('vigente_desde', '<=', $dia->toDateString())
            ->orderByDesc('vigente_desde')
            ->orderByDesc('id')
            ->first();

        if (!$version) {
            return [
                'dia_semana' => $numero,
                'dia_nombre' => $nombre,
                'laborable' => (bool) $turno->{$nombre},
                'hora_inicio' => substr((string) $turno->hora_inicio, 0, 5),
                'hora_fin' => substr((string) $turno->hora_fin, 0, 5),
                'horas_jornada' => (float) $turno->horas_jornada,
                'minutos_comida' => (int) $turno->minutos_comida,
                'comida_cuenta_jornada' => (bool) $turno->comida_cuenta_jornada,
                'vigente_desde' => null,
                'origen' => 'turno_original',
            ];
        }

        return [
            'dia_semana' => $numero,
            'dia_nombre' => $nombre,
            'laborable' => (bool) $version->laborable,
            'hora_inicio' => $version->hora_inicio ? substr((string) $version->hora_inicio, 0, 5) : null,
            'hora_fin' => $version->hora_fin ? substr((string) $version->hora_fin, 0, 5) : null,
            'horas_jornada' => $version->horas_jornada === null ? null : (float) $version->horas_jornada,
            'minutos_comida' => (int) $version->minutos_comida,
            'comida_cuenta_jornada' => (bool) $version->comida_cuenta_jornada,
            'vigente_desde' => $version->vigente_desde,
            'origen' => 'horario_semanal',
        ];
    }

    /**
     * Copia EN MEMORIA el turno y aplica el horario correspondiente a la
     * fecha de inicio de la asistencia. Nunca persiste cambios al turno base.
     * Así los snapshots existentes guardan los valores reales de ese día.
     */
    public static function turnoEfectivo(Turno $turno, CarbonInterface|string $fecha): Turno
    {
        $config = self::paraFecha($turno, $fecha);
        $copia = clone $turno;
        $dia = $config['dia_nombre'];
        $copia->forceFill([
            'hora_inicio' => $config['hora_inicio'] ? $config['hora_inicio'] . ':00' : $turno->hora_inicio,
            'hora_fin' => $config['hora_fin'] ? $config['hora_fin'] . ':00' : $turno->hora_fin,
            'horas_jornada' => $config['horas_jornada'] ?? $turno->horas_jornada,
            'minutos_comida' => $config['minutos_comida'],
            'comida_cuenta_jornada' => $config['comida_cuenta_jornada'],
            $dia => $config['laborable'],
        ]);
        return $copia;
    }

    /** Becarios: máximo 5 h, excepto días con jornadas ordinarias más cortas. */
    public static function jornadaRequerida(array $config, bool $esBecario): ?float
    {
        if (!$config['laborable'] || $config['horas_jornada'] === null) {
            return null;
        }
        return $esBecario
            ? min(5.0, (float) $config['horas_jornada'])
            : (float) $config['horas_jornada'];
    }
}
