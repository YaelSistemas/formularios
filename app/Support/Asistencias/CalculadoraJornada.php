<?php

namespace App\Support\Asistencias;

/**
 * Calcula el trabajo efectivo y el cumplimiento de la jornada.
 * Todos los tiempos se manejan en segundos para conservar la precisión.
 */
final class CalculadoraJornada
{
    public const FECHA_NUEVAS_REGLAS = '2026-12-01';

    public static function calcularParaFecha(
        string $fechaJornada,
        int $segundosPresencia,
        int $segundosComida,
        float $horasJornada,
        bool $comidaCuentaJornada,
        int $minutosComidaPermitidos,
        bool $esBecario = false
    ): array {
        $fecha = \DateTimeImmutable::createFromFormat('!Y-m-d', $fechaJornada);
        if (!$fecha || $fecha->format('Y-m-d') !== $fechaJornada) {
            throw new \InvalidArgumentException('Fecha de jornada inválida.');
        }

        if ($fechaJornada < self::FECHA_NUEVAS_REGLAS) {
            return self::calcularAnterior($segundosPresencia, $segundosComida,
                $horasJornada, $comidaCuentaJornada, $minutosComidaPermitidos);
        }

        return self::calcular($segundosPresencia, $segundosComida,
            $horasJornada, $comidaCuentaJornada, $minutosComidaPermitidos, $esBecario);
    }

    public static function calcular(
        int $segundosPresencia,
        int $segundosComida,
        float $horasJornada,
        bool $comidaCuentaJornada,
        int $minutosComidaPermitidos,
        bool $esBecario = false
    ): array {
        $presencia = max(0, $segundosPresencia);

        $comidaReal = max(
            0,
            min($segundosComida, $presencia)
        );

        // Los becarios conservan su regla especial:
        // la presencia completa se considera tiempo trabajado.
        $trabajoEfectivo = $esBecario
            ? $presencia
            : $presencia - $comidaReal;

        // Solamente la comida registrada y autorizada puede
        // contar para cumplir la jornada cuando así esté configurado.
        $comidaReconocida = !$esBecario && $comidaCuentaJornada
            ? min($comidaReal, max(0, $minutosComidaPermitidos) * 60)
            : 0;

        $computable = $trabajoEfectivo + $comidaReconocida;

        // Jornada requerida.
        // Becarios: máximo 5 horas.
        $requerido = max(
            0,
            (int) round(
                ($esBecario
                    ? min(5.0, $horasJornada)
                    : $horasJornada
                ) * 3600
            )
        );

        // Margen de comida para clasificar excedentes.
        //
        // Aplica únicamente a empleados normales cuando
        // la comida NO cuenta para cumplir su jornada.
        //
        // No se suma al trabajo efectivo ni permite
        // cumplir una jornada incompleta.
        $margenComida = (!$esBecario && !$comidaCuentaJornada)
            ? max(
                0,
                max(0, $minutosComidaPermitidos) * 60 - $comidaReal
            )
            : 0;

        // Conservar la tolerancia existente de 60 minutos.
        // El excedente comienza al alcanzar este límite.
        $limiteExcedido = $requerido + $margenComida + 3600;

        // Una comida superior al doble del tiempo asignado es irregular.
        $limiteComidaIrregular = max(0, $minutosComidaPermitidos) * 120;

        if ($limiteComidaIrregular > 0 && $comidaReal > $limiteComidaIrregular) {
            $estado = 'irregular';
        } elseif ($computable < $requerido) {
            $estado = 'incompleta';
        } elseif ($trabajoEfectivo >= $limiteExcedido) {
            $estado = 'excedida';
        } else {
            $estado = 'cumplida';
        }

        return [
            'segundos_trabajados' => $trabajoEfectivo,
            'segundos_computables' => $computable,
            'estado_jornada' => $estado,
        ];
    }

    private static function calcularAnterior(
        int $segundosPresencia,
        int $segundosComida,
        float $horasJornada,
        bool $comidaCuentaJornada,
        int $minutosComidaPermitidos
    ): array {
        $presencia = max(0, $segundosPresencia);
        $comidaReal = max(0, min($segundosComida, $presencia));
        $trabajoEfectivo = $presencia - $comidaReal;

        // Solo el tiempo de comida autorizado puede contar para cumplir la jornada.
        // La comida NO se convierte en trabajo efectivo ni genera tiempo excedido.
        $comidaReconocida = $comidaCuentaJornada
            ? min($comidaReal, max(0, $minutosComidaPermitidos) * 60)
            : 0;
        $computable = $trabajoEfectivo + $comidaReconocida;

        $requerido = max(0, (int) round($horasJornada * 3600));
        $limiteExcedido = $requerido + 3600; // Tolerancia existente: 60 minutos.

        if ($computable < $requerido) {
            $estado = 'incompleta';
        } elseif ($trabajoEfectivo >= $limiteExcedido) {
            $estado = 'excedida';
        } else {
            $estado = 'cumplida';
        }

        return [
            'segundos_trabajados' => $trabajoEfectivo,
            'segundos_computables' => $computable,
            'estado_jornada' => $estado,
        ];
    }
}
