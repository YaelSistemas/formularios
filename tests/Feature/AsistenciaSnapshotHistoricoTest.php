<?php

namespace Tests\Feature;

use App\Models\Asistencia;
use App\Models\Turno;
use App\Support\Asistencias\HorarioSemanalTurno;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AsistenciaSnapshotHistoricoTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Protección: nunca ejecutar sobre MySQL o MariaDB.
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

        Schema::create('asistencias', function (Blueprint $table) {
            $table->id();
            $table->date('fecha');
            $table->dateTime('hora_entrada');
            $table->unsignedBigInteger('turno_id_snapshot')->nullable();
            $table->decimal('turno_horas_jornada_snapshot', 5, 2)->nullable();
            $table->decimal('jornada_horas_requeridas_snapshot', 5, 2)->nullable();
            $table->unsignedSmallInteger('turno_minutos_comida_snapshot')->nullable();
            $table->boolean('turno_comida_cuenta_jornada_snapshot')->nullable();
            $table->boolean('jornada_es_becario_snapshot')->nullable();
            $table->timestamps();
        });
    }

    private function crearTurno(): Turno
    {
        $turno = new Turno();

        $turno->forceFill([
            'id' => 1,
            'nombre' => 'Diurno',
            'hora_inicio' => '06:00:00',
            'hora_fin' => '20:00:00',
            'horas_jornada' => 8,
            'minutos_comida' => 60,
            'comida_cuenta_jornada' => false,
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

    private function agregarVersionSabado(
        string $desde,
        float $horas
    ): void {
        DB::table('turno_horarios_semanales')->insert([
            'turno_id' => 1,
            'dia_semana' => 6,
            'vigente_desde' => $desde,
            'laborable' => true,
            'hora_inicio' => '06:00:00',
            'hora_fin' => '20:00:00',
            'horas_jornada' => $horas,
            'minutos_comida' => 0,
            'comida_cuenta_jornada' => false,
        ]);
    }

    private function guardarAsistencia(
        Turno $turno,
        string $fecha
    ): int {
        $efectivo = HorarioSemanalTurno::turnoEfectivo(
            $turno,
            $fecha
        );

        // Reproducimos los campos de snapshot usados
        // durante la creación de una asistencia.
        $asistencia = Asistencia::create([
            'fecha' => $fecha,
            'hora_entrada' => $fecha . ' 09:00:00',
            'turno_id_snapshot' => $efectivo->id,
            'turno_horas_jornada_snapshot' =>
                $efectivo->horas_jornada,
            'jornada_horas_requeridas_snapshot' =>
                $efectivo->horas_jornada,
            'turno_minutos_comida_snapshot' =>
                $efectivo->minutos_comida,
            'turno_comida_cuenta_jornada_snapshot' =>
                $efectivo->comida_cuenta_jornada,
            'jornada_es_becario_snapshot' => false,
        ]);

        return $asistencia->id;
    }

    public function test_asistencias_conservan_snapshots_historicos(): void
    {
        $turno = $this->crearTurno();

        $this->agregarVersionSabado('2026-11-01', 5);

        $id21 = $this->guardarAsistencia(
            $turno, '2026-11-21'
        );

        $id25 = $this->guardarAsistencia(
            $turno, '2026-11-25'
        );

        $this->agregarVersionSabado('2026-11-26', 6);

        $id28 = $this->guardarAsistencia(
            $turno, '2026-11-28'
        );

        // Simular otra modificación futura del horario.
        $this->agregarVersionSabado('2026-12-05', 7);

        // Leer nuevamente las asistencias desde SQLite.
        $a21 = Asistencia::findOrFail($id21);
        $a25 = Asistencia::findOrFail($id25);
        $a28 = Asistencia::findOrFail($id28);

        $this->assertEquals(
            5, $a21->turno_horas_jornada_snapshot
        );
        $this->assertEquals(
            8, $a25->turno_horas_jornada_snapshot
        );
        $this->assertEquals(
            6, $a28->turno_horas_jornada_snapshot
        );

        $this->assertEquals(
            5, $a21->jornada_horas_requeridas_snapshot
        );
        $this->assertEquals(
            8, $a25->jornada_horas_requeridas_snapshot
        );
        $this->assertEquals(
            6, $a28->jornada_horas_requeridas_snapshot
        );

        $this->assertEquals(
            0, $a21->turno_minutos_comida_snapshot
        );
        $this->assertEquals(
            60, $a25->turno_minutos_comida_snapshot
        );
        $this->assertEquals(
            0, $a28->turno_minutos_comida_snapshot
        );

        $this->assertEquals(
            1, $a21->turno_id_snapshot
        );
        $this->assertEquals(
            1, $a25->turno_id_snapshot
        );
        $this->assertEquals(
            1, $a28->turno_id_snapshot
        );
    }


public function test_controlador_recupera_jornadas_desde_snapshots(): void
{
    $turno = $this->crearTurno();

    $this->agregarVersionSabado('2026-11-01', 5);

    $id21 = $this->guardarAsistencia(
        $turno, '2026-11-21'
    );

    $id25 = $this->guardarAsistencia(
        $turno, '2026-11-25'
    );

    $this->agregarVersionSabado('2026-11-26', 6);

    $id28 = $this->guardarAsistencia(
        $turno, '2026-11-28'
    );

    // Nueva versión futura que no debe afectar
    // a las asistencias previamente registradas.
    $this->agregarVersionSabado('2026-12-05', 7);

    // Acceder al método privado real del controlador.
    $reflexion = new \ReflectionClass(
        \App\Http\Controllers\Api\AsistenciasController::class
    );

    $controlador = $reflexion->newInstanceWithoutConstructor();

    $metodo = $reflexion->getMethod('getTurnoAsistencia');

    $turno21 = $metodo->invoke(
        $controlador,
        Asistencia::findOrFail($id21)
    );

    $turno25 = $metodo->invoke(
        $controlador,
        Asistencia::findOrFail($id25)
    );

    $turno28 = $metodo->invoke(
        $controlador,
        Asistencia::findOrFail($id28)
    );

    // El controlador debe recuperar las horas históricas.
    $this->assertSame(5.0, $turno21->horas_jornada);
    $this->assertSame(8.0, $turno25->horas_jornada);
    $this->assertSame(6.0, $turno28->horas_jornada);

    // Y también la comida correspondiente a cada fecha.
    $this->assertSame(0, $turno21->minutos_comida);
    $this->assertSame(60, $turno25->minutos_comida);
    $this->assertSame(0, $turno28->minutos_comida);

    // Los tres registros deben corresponder al mismo turno.
    $this->assertSame(1, $turno21->id);
    $this->assertSame(1, $turno25->id);
    $this->assertSame(1, $turno28->id);
}


public function test_calculo_jornada_utiliza_snapshots_historicos(): void
{
    $turno = $this->crearTurno();

    $this->agregarVersionSabado('2026-11-01', 5);

    $id21 = $this->guardarAsistencia($turno, '2026-11-21');
    $id25 = $this->guardarAsistencia($turno, '2026-11-25');

    $this->agregarVersionSabado('2026-11-26', 6);

    $id28 = $this->guardarAsistencia($turno, '2026-11-28');

    // Simular una modificación futura del turno.
    $this->agregarVersionSabado('2026-12-05', 7);

    $controlador = new \App\Http\Controllers\Api\AsistenciasController();

    $metodo = new \ReflectionMethod(
        $controlador,
        'getTurnoAsistencia'
    );

    $casos = [
        [
            'id' => $id21,
            'presencia' => 5 * 3600,
            'comida' => 0,
            'trabajados' => 5 * 3600,
            'estado' => 'cumplida',
        ],
        [
            'id' => $id25,
            'presencia' => 9 * 3600,
            'comida' => 3600,
            'trabajados' => 8 * 3600,
            'estado' => 'cumplida',
        ],
        [
            'id' => $id28,
            'presencia' => 6 * 3600,
            'comida' => 0,
            'trabajados' => 6 * 3600,
            'estado' => 'cumplida',
        ],
    ];

    foreach ($casos as $caso) {
        $asistencia = Asistencia::findOrFail($caso['id']);

        // Recuperar el turno desde el snapshot histórico.
        $turnoHistorico = $metodo->invoke(
            $controlador,
            $asistencia
        );

        // Utilizar los mismos parámetros de cálculo
        // que emplea el método de salida.
        $resultado = \App\Support\Asistencias\CalculadoraJornada::calcular(
            $caso['presencia'],
            $caso['comida'],
            (float) $turnoHistorico->horas_jornada,
            (bool) $turnoHistorico->comida_cuenta_jornada,
            (int) $turnoHistorico->minutos_comida,
            (bool) $asistencia->jornada_es_becario_snapshot
        );

        $this->assertSame(
            $caso['trabajados'],
            $resultado['segundos_trabajados']
        );

        $this->assertSame(
            $caso['estado'],
            $resultado['estado_jornada']
        );
    }
}

}
