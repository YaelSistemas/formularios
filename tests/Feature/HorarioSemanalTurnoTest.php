<?php

namespace Tests\Feature;

use App\Models\Turno;
use App\Support\Asistencias\HorarioSemanalTurno;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Tests\TestCase;

class HorarioSemanalTurnoTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Impedir ejecutar esta prueba sobre MariaDB u otra BD.
        $this->assertSame('sqlite', DB::connection()->getDriverName());
        $this->assertSame(':memory:', DB::connection()->getDatabaseName());

        Schema::create('turno_horarios_semanales', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('turno_id');
            $table->unsignedTinyInteger('dia_semana');
            $table->date('vigente_desde');
            $table->boolean('laborable');
            $table->time('hora_inicio')->nullable();
            $table->time('hora_fin')->nullable();
            $table->decimal('horas_jornada', 5, 2)->nullable();
            $table->unsignedInteger('minutos_comida')->default(0);
            $table->boolean('comida_cuenta_jornada')->default(false);
            $table->timestamps();
        });

        // Configuración del sábado vigente desde el 24/11/2026.
        DB::table('turno_horarios_semanales')->insert([
            'turno_id' => 1,
            'dia_semana' => 6,
            'vigente_desde' => '2026-11-24',
            'laborable' => true,
            'hora_inicio' => '06:00:00',
            'hora_fin' => '20:00:00',
            'horas_jornada' => 5,
            'minutos_comida' => 0,
            'comida_cuenta_jornada' => false,
        ]);
    }

    private function crearTurno(): Turno
    {
        // Modelo en memoria: no se guarda en la base de datos.
        $turno = new Turno();

        $turno->forceFill([
            'id' => 1,
            'nombre' => 'Diurno',
            'hora_inicio' => '06:00:00',
            'hora_fin' => '20:00:00',
            'horas_jornada' => 8,
            'minutos_comida' => 60,
            'comida_cuenta_jornada' => true,
            'lunes' => true,
            'martes' => true,
            'miercoles' => true,
            'jueves' => true,
            'viernes' => true,
            'sabado' => true,
            'domingo' => false,
        ]);

        return $turno;
    }

    public function test_fecha_anterior_utiliza_turno_original(): void
    {
        $config = HorarioSemanalTurno::paraFecha(
            $this->crearTurno(),
            '2026-11-21'
        );

        $this->assertSame('turno_original', $config['origen']);
        $this->assertSame(8.0, $config['horas_jornada']);
        $this->assertSame(60, $config['minutos_comida']);
    }

    public function test_sabado_utiliza_horario_semanal(): void
    {
        $config = HorarioSemanalTurno::paraFecha(
            $this->crearTurno(),
            '2026-11-28'
        );

        $this->assertSame('horario_semanal', $config['origen']);
        $this->assertTrue($config['laborable']);
        $this->assertSame(5.0, $config['horas_jornada']);
        $this->assertSame(0, $config['minutos_comida']);
        $this->assertFalse($config['comida_cuenta_jornada']);
    }

    public function test_turno_efectivo_no_modifica_original(): void
    {
        $original = $this->crearTurno();

        $efectivo = HorarioSemanalTurno::turnoEfectivo(
            $original,
            '2026-11-28'
        );

        $this->assertEquals(5, $efectivo->horas_jornada);
        $this->assertSame(0, $efectivo->minutos_comida);

        $this->assertEquals(8, $original->horas_jornada);
        $this->assertSame(60, $original->minutos_comida);
    }

    public function test_jornada_de_usuario_normal_y_becario(): void
    {
        $config = HorarioSemanalTurno::paraFecha(
            $this->crearTurno(),
            '2026-11-28'
        );

        $this->assertSame(
            5.0,
            HorarioSemanalTurno::jornadaRequerida($config, false)
        );

        $this->assertSame(
            5.0,
            HorarioSemanalTurno::jornadaRequerida($config, true)
        );
    }

    public function test_version_futura_no_modifica_fecha_anterior(): void
    {
        DB::table('turno_horarios_semanales')->insert([
            'turno_id' => 1,
            'dia_semana' => 6,
            'vigente_desde' => '2026-12-05',
            'laborable' => false,
            'hora_inicio' => null,
            'hora_fin' => null,
            'horas_jornada' => null,
            'minutos_comida' => 0,
            'comida_cuenta_jornada' => false,
        ]);

        $configAnterior = HorarioSemanalTurno::paraFecha(
            $this->crearTurno(),
            '2026-11-28'
        );

        $configNueva = HorarioSemanalTurno::paraFecha(
            $this->crearTurno(),
            '2026-12-05'
        );

        $this->assertTrue($configAnterior['laborable']);
        $this->assertSame(5.0, $configAnterior['horas_jornada']);

        $this->assertFalse($configNueva['laborable']);
        $this->assertNull($configNueva['horas_jornada']);
    }

    public function test_versiones_noviembre_y_snapshots_historicos(): void
{
    // Primera versión del sábado: 5 horas desde el 01/11/2026.
    DB::table('turno_horarios_semanales')->insert([
        'turno_id' => 1,
        'dia_semana' => 6,
        'vigente_desde' => '2026-11-01',
        'laborable' => true,
        'hora_inicio' => '06:00:00',
        'hora_fin' => '20:00:00',
        'horas_jornada' => 5,
        'minutos_comida' => 0,
        'comida_cuenta_jornada' => false,
    ]);

    $turno = $this->crearTurno();

    // Capturar la configuración que tendría la asistencia del 21.
    $efectivo21 = HorarioSemanalTurno::turnoEfectivo(
        $turno,
        '2026-11-21'
    );

    $snapshot21 = [
        'horas_jornada' => (float) $efectivo21->horas_jornada,
        'minutos_comida' => (int) $efectivo21->minutos_comida,
    ];

    // Capturar la configuración del miércoles 25.
    $efectivo25 = HorarioSemanalTurno::turnoEfectivo(
        $turno,
        '2026-11-25'
    );

    $snapshot25 = [
        'horas_jornada' => (float) $efectivo25->horas_jornada,
        'minutos_comida' => (int) $efectivo25->minutos_comida,
    ];

    // Registrar una versión posterior de sábado: 6 horas.
    DB::table('turno_horarios_semanales')->insert([
        'turno_id' => 1,
        'dia_semana' => 6,
        'vigente_desde' => '2026-11-26',
        'laborable' => true,
        'hora_inicio' => '06:00:00',
        'hora_fin' => '20:00:00',
        'horas_jornada' => 6,
        'minutos_comida' => 0,
        'comida_cuenta_jornada' => false,
    ]);

    $efectivo28 = HorarioSemanalTurno::turnoEfectivo(
        $turno,
        '2026-11-28'
    );

    $snapshot28 = [
        'horas_jornada' => (float) $efectivo28->horas_jornada,
        'minutos_comida' => (int) $efectivo28->minutos_comida,
    ];

    // Verificar las tres configuraciones.
    $this->assertSame(5.0, $snapshot21['horas_jornada']);
    $this->assertSame(0, $snapshot21['minutos_comida']);

    $this->assertSame(8.0, $snapshot25['horas_jornada']);
    $this->assertSame(60, $snapshot25['minutos_comida']);

    $this->assertSame(6.0, $snapshot28['horas_jornada']);
    $this->assertSame(0, $snapshot28['minutos_comida']);

    // La nueva versión no altera los valores capturados.
    $this->assertSame(5.0, $snapshot21['horas_jornada']);
    $this->assertSame(8.0, $snapshot25['horas_jornada']);

    // Tampoco cambia el turno base.
    $this->assertEquals(8, $turno->horas_jornada);
    $this->assertSame(60, $turno->minutos_comida);
}
}
