<?php

namespace Tests\Unit;

use App\Support\Asistencias\CalculadoraJornada;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class CalculadoraJornadaTest extends TestCase
{
    public static function jornadasSabado(): array
    {
        return [
            '4 horas incompleta' => [14400, 'incompleta'],
            '4:59:59 incompleta' => [17999, 'incompleta'],
            '5 horas cumplida' => [18000, 'cumplida'],
            '5:59:59 cumplida' => [21599, 'cumplida'],
            '6 horas excedida' => [21600, 'excedida'],
            '7 horas excedida' => [25200, 'excedida'],
        ];
    }

    #[DataProvider('jornadasSabado')]
    public function test_jornada_especial_del_sabado(
        int $segundos,
        string $estadoEsperado
    ): void {
        $resultado = CalculadoraJornada::calcular(
            $segundos,
            0,
            5.0,
            false,
            0,
            false
        );

        $this->assertSame(
            $segundos,
            $resultado['segundos_trabajados']
        );

        $this->assertSame(
            $estadoEsperado,
            $resultado['estado_jornada']
        );
    }

    public function test_becario_no_descuenta_comida(): void
    {
        $resultado = CalculadoraJornada::calcular(
            18000,
            3600,
            8.0,
            true,
            60,
            true
        );

        $this->assertSame(
            18000,
            $resultado['segundos_trabajados']
        );

        $this->assertSame(
            'cumplida',
            $resultado['estado_jornada']
        );
    }

    public function test_empleado_normal_descuenta_comida(): void
    {
        $resultado = CalculadoraJornada::calcular(
            18000,
            3600,
            5.0,
            false,
            60,
            false
        );

        $this->assertSame(
            14400,
            $resultado['segundos_trabajados']
        );

        $this->assertSame(
            'incompleta',
            $resultado['estado_jornada']
        );
    }

    public function test_comida_autorizada_cuenta_para_cumplimiento(): void
    {
        $resultado = CalculadoraJornada::calcular(
            18000,
            3600,
            5.0,
            true,
            60,
            false
        );

        $this->assertSame(
            14400,
            $resultado['segundos_trabajados']
        );

        $this->assertSame(
            18000,
            $resultado['segundos_computables']
        );

        $this->assertSame(
            'cumplida',
            $resultado['estado_jornada']
        );
    }

        public static function jornadasOchoHorasConMargenComida(): array
    {
        return [
            '7 horas sin comida incompleta' =>
                [25200, 0, 25200, 'incompleta'],

            '8 horas sin comida cumplida' =>
                [28800, 0, 28800, 'cumplida'],

            '8 horas presencia con 1 hora comida incompleta' =>
                [28800, 3600, 25200, 'incompleta'],

            '9 horas presencia con 1 hora comida cumplida' =>
                [32400, 3600, 28800, 'cumplida'],

            '9 horas presencia con 30 minutos comida cumplida' =>
                [32400, 1800, 30600, 'cumplida'],

            '9 horas sin comida cumplida' =>
                [32400, 0, 32400, 'cumplida'],

            '9 horas presencia con 90 minutos comida incompleta' =>
                [32400, 5400, 27000, 'incompleta'],

            '9 horas 59 minutos 59 segundos sin comida cumplida' =>
                [35999, 0, 35999, 'cumplida'],

            '10 horas sin comida excedida' =>
                [36000, 0, 36000, 'excedida'],

            '10 horas presencia con 1 hora comida excedida' =>
                [36000, 3600, 32400, 'excedida'],

            '11 horas presencia con 1 hora comida excedida' =>
                [39600, 3600, 36000, 'excedida'],

            '9 horas 59 minutos 59 segundos con 1 hora comida cumplida' =>
                [35999, 3600, 32399, 'cumplida'],

            '10 horas 1 segundo con 1 hora comida excedida' =>
                [36001, 3600, 32401, 'excedida'],

            '9 horas 59 minutos 59 segundos con 30 minutos comida cumplida' =>
                [35999, 1800, 34199, 'cumplida'],

            '10 horas con 30 minutos comida excedida' =>
                [36000, 1800, 34200, 'excedida'],
        ];
    }

    #[DataProvider('jornadasOchoHorasConMargenComida')]
    public function test_jornada_ocho_horas_con_margen_comida(
        int $presencia,
        int $comida,
        int $trabajadoEsperado,
        string $estadoEsperado
    ): void {
        $resultado = CalculadoraJornada::calcular(
            $presencia,
            $comida,
            8.0,
            false,
            60,
            false
        );

        $this->assertSame(
            $trabajadoEsperado,
            $resultado['segundos_trabajados']
        );

        $this->assertSame(
            $trabajadoEsperado,
            $resultado['segundos_computables']
        );

        $this->assertSame(
            $estadoEsperado,
            $resultado['estado_jornada']
        );
    }

    public function test_becario_conserva_su_limite_de_excedente(): void
    {
        $cumplida = CalculadoraJornada::calcular(
            21599,
            0,
            8.0,
            false,
            60,
            true
        );

        $excedida = CalculadoraJornada::calcular(
            21600,
            0,
            8.0,
            false,
            60,
            true
        );

        $this->assertSame(
            'cumplida',
            $cumplida['estado_jornada']
        );

        $this->assertSame(
            'excedida',
            $excedida['estado_jornada']
        );
    }

    public function test_comida_que_cuenta_no_agrega_margen_de_excedente(): void
    {
        $resultado = CalculadoraJornada::calcular(
            32400,
            0,
            8.0,
            true,
            60,
            false
        );

        $this->assertSame(
            32400,
            $resultado['segundos_trabajados']
        );

        $this->assertSame(
            'excedida',
            $resultado['estado_jornada']
        );
    }
    public function test_comida_irregular_supera_el_doble(): void
    {
        foreach ([30, 45, 60, 90] as $minutos) {
            $limite = $minutos * 120;
            $normal = CalculadoraJornada::calcular(28800 + $limite, $limite, 8, false, $minutos);
            $irregular = CalculadoraJornada::calcular(28801 + $limite, $limite + 1, 8, false, $minutos);
            $this->assertSame('cumplida', $normal['estado_jornada']);
            $this->assertSame('irregular', $irregular['estado_jornada']);
            $this->assertSame(28800, $irregular['segundos_trabajados']);
        }
    }

    public function test_comida_irregular_tiene_prioridad_y_respeta_historial(): void
    {
        $this->assertSame('irregular', CalculadoraJornada::calcular(32400, 7201, 8, false, 60)['estado_jornada']);
        $this->assertSame('irregular', CalculadoraJornada::calcular(50000, 7201, 8, false, 60)['estado_jornada']);
        $this->assertSame('cumplida', CalculadoraJornada::calcularParaFecha('2026-11-30', 36001, 7201, 8, false, 60)['estado_jornada']);
        $this->assertSame('cumplida', CalculadoraJornada::calcular(32400, 3600, 8, false, 0)['estado_jornada']);
    }
}
