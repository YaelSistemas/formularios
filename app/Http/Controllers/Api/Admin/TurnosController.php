<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Turno;
use App\Models\TurnoHistory;
use Illuminate\Support\Facades\DB;
use App\Models\UserControlAcceso;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class TurnosController extends Controller
{
    /**
     * Listado de turnos.
     */
    public function index(Request $request)
    {
        $query = Turno::query()
            ->orderByDesc('activo')
            ->orderBy('nombre')
            ->orderByDesc('vigente_desde');

        if ($request->filled('search')) {
            $search = trim((string) $request->search);

            $query->where(function ($q) use ($search) {
                $q->where('nombre', 'like', "%{$search}%")
                    ->orWhere('descripcion', 'like', "%{$search}%");
            });
        }

        return response()->json([
            'turnos' => $query->get(),
        ]);
    }

    /**
     * Ver un turno.
     */
    public function show(Turno $turno)
    {
        return response()->json([
            'turno' => $turno,
        ]);
    }

    /**
     * Consulta las reglas semanales guardadas, sin alterar el turno base.
     * Se devuelve también el último cambio programado de cada día.
     */
    public function horarioSemanal(Turno $turno)
    {
        $dias = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
        $registros = DB::table('turno_horarios_semanales')
            ->where('turno_id', $turno->id)
            ->orderBy('vigente_desde')
            ->orderBy('id')
            ->get();

        $horarios = [];
        foreach ($dias as $indice => $nombre) {
            $numero = $indice + 1;
            $version = $registros->where('dia_semana', $numero)->last();
            $horarios[] = [
                'dia_semana' => $numero,
                'dia_nombre' => $nombre,
                'laborable' => $version ? (bool) $version->laborable : (bool) $turno->{$nombre},
                'hora_inicio' => substr((string) ($version->hora_inicio ?? $turno->hora_inicio), 0, 5),
                'hora_fin' => substr((string) ($version->hora_fin ?? $turno->hora_fin), 0, 5),
                'horas_jornada' => (float) ($version->horas_jornada ?? $turno->horas_jornada),
                'minutos_comida' => (int) ($version->minutos_comida ?? $turno->minutos_comida),
                'comida_cuenta_jornada' => $version
                    ? (bool) $version->comida_cuenta_jornada
                    : (bool) $turno->comida_cuenta_jornada,
                'ultima_vigencia' => $version->vigente_desde ?? null,
            ];
        }

        return response()->json([
            'turno' => ['id' => $turno->id, 'nombre' => $turno->nombre],
            'horarios' => $horarios,
            'fechas_programadas' => $registros->pluck('vigente_desde')->unique()->values(),
            'mensaje' => 'Los horarios se aplican automáticamente según la fecha de cada nueva asistencia y se conservan en su historial.',
        ]);
    }

    /**
     * Programa 7 reglas semanales con vigencia futura. Nunca reescribe el pasado.
     */
    public function guardarHorarioSemanal(Request $request, Turno $turno)
    {
        if ($turno->nombre_historico !== null) {
            throw ValidationException::withMessages([
                'turno' => 'Este turno fue retirado. Su horario histórico no se puede modificar.',
            ]);
        }
        // Compatibilidad para clientes anteriores: conserva la ruta, pero
        // utiliza las mismas garantías de fecha e historial del editor nuevo.
        $request->merge(['aplicar_desde' => $request->input('vigente_desde')]);
        $horarios = $this->validarSemana($request, false, $turno);
        $desde = (string) $request->input('aplicar_desde');

        DB::transaction(function () use ($request, $turno, $horarios, $desde) {
            $this->insertarSemana($turno, $horarios, $desde);
            TurnoHistory::create([
                'turno_id' => $turno->id,
                'action' => 'updated',
                'changes' => [
                    'horario_semanal' => [
                        'before' => 'Versión anterior conservada',
                        'after' => 'Nueva versión desde '.$desde,
                    ],
                ],
                'snapshot' => $this->buildSnapshot($turno),
                'actor_user_id' => $request->user()?->id,
            ]);
        });

        return response()->json([
            'message' => 'Horario semanal programado correctamente.',
            'vigente_desde' => $desde,
        ]);
    }

    /**
     * Historial de un turno.
     */
    public function history(Turno $turno)
    {
        $history = TurnoHistory::query()
            ->where(
                'turno_id',
                $turno->id
            )
            ->with([
                'actor:id,name,email',
            ])
            ->orderBy('created_at')
            ->orderBy('id')
            ->get()
            ->map(function (TurnoHistory $item) {
                return [
                    'id' =>
                        $item->id,
    
                    'action' =>
                        $item->action,
    
                    'changes' =>
                        $item->changes ?? [],
    
                    'snapshot' =>
                        $item->snapshot,
    
                    'created_at' =>
                        $item->created_at
                            ?->format(
                                'Y-m-d H:i:s'
                            ),
    
                    'actor' =>
                        $item->actor
                            ? [
                                'id' =>
                                    $item->actor->id,
    
                                'name' =>
                                    $item->actor->name,
    
                                'email' =>
                                    $item->actor->email,
                            ]
                            : null,
                ];
            })
            ->values();
    
        // Versiones semanales registradas: permite mostrar diferencias reales
        // entre jornadas sin modificar historiales ni datos existentes.
        $horariosVersiones = DB::table('turno_horarios_semanales')
            ->where('turno_id', $turno->id)
            ->orderBy('vigente_desde')->orderBy('dia_semana')->orderBy('id')
            ->get()
            ->groupBy('vigente_desde')
            ->map(function ($registros, $fecha) {
                return [
                    'vigente_desde' => substr((string) $fecha, 0, 10),
                    'horarios' => $registros->map(function ($dia) {
                        return [
                            'dia_semana' => (int) $dia->dia_semana,
                            'laborable' => (bool) $dia->laborable,
                            'hora_inicio' => $dia->hora_inicio ? substr((string) $dia->hora_inicio, 0, 5) : null,
                            'hora_fin' => $dia->hora_fin ? substr((string) $dia->hora_fin, 0, 5) : null,
                            'horas_jornada' => $dia->horas_jornada === null ? null : (float) $dia->horas_jornada,
                            'minutos_comida' => (int) $dia->minutos_comida,
                            'comida_cuenta_jornada' => (bool) $dia->comida_cuenta_jornada,
                        ];
                    })->values(),
                ];
            })->values();

        return response()->json([
            'turno' => [
                'id' =>
                    $turno->id,
    
                'nombre' =>
                    $turno->nombre,
            ],
    
            'horarios_versiones' => $horariosVersiones,

            'history' =>
                $history,
        ]);
    }

    /**
     * Valida los siete días. Crear permite la vigencia inicial histórica;
     * editar exige fecha de aplicación actual o posterior.
     */
    private function validarSemana(Request $request, bool $esCreacion, ?Turno $turno = null): array
    {
        $reglas = [
            'horarios' => ['required', 'array', 'size:7'],
            'horarios.*.dia_semana' => ['required', 'integer', 'between:1,7'],
            'horarios.*.laborable' => ['required', 'boolean'],
            'horarios.*.hora_inicio' => ['nullable', 'date_format:H:i'],
            'horarios.*.hora_fin' => ['nullable', 'date_format:H:i'],
            'horarios.*.horas_jornada' => ['nullable', 'numeric', 'min:0.25', 'max:24'],
            'horarios.*.minutos_comida' => ['required', 'integer', 'min:0', 'max:600'],
            'horarios.*.comida_cuenta_jornada' => ['required', 'boolean'],
        ];
        if (!$esCreacion) {
            $reglas['aplicar_desde'] = [
                'required', 'date_format:Y-m-d',
                'after_or_equal:'.now('America/Mexico_City')->toDateString(),
            ];
        }
        $datos = $request->validate($reglas);
        $dias = collect($datos['horarios'])->keyBy('dia_semana');
        if ($dias->count() !== 7 || $dias->keys()->sort()->values()->all() !== [1, 2, 3, 4, 5, 6, 7]) {
            throw ValidationException::withMessages(['horarios' => 'Debes enviar los siete días, sin duplicados.']);
        }
        if (!$dias->contains(fn ($dia) => (bool) $dia['laborable'])) {
            throw ValidationException::withMessages(['horarios' => 'Selecciona al menos un día laborable.']);
        }
        foreach ($dias as $dia) {
            if ((bool) $dia['laborable'] &&
                (empty($dia['hora_inicio']) || empty($dia['hora_fin']) || empty($dia['horas_jornada']))) {
                throw ValidationException::withMessages(['horarios' => 'Cada día laborable necesita entrada, salida y jornada.']);
            }
        }
        if (!$esCreacion && $turno) {
            $desde = $datos['aplicar_desde'];
            $inicioTurno = $turno->vigente_desde?->format('Y-m-d');
            if ($inicioTurno && $desde < $inicioTurno) {
                throw ValidationException::withMessages([
                    'aplicar_desde' => 'La fecha de aplicación no puede ser anterior al inicio del turno ('.$inicioTurno.').',
                ]);
            }
            $ultima = DB::table('turno_horarios_semanales')->where('turno_id', $turno->id)
                ->max('vigente_desde');
            if ($ultima && $desde <= substr((string) $ultima, 0, 10)) {
                throw ValidationException::withMessages([
                    'aplicar_desde' => 'Selecciona una fecha posterior a la última versión semanal programada ('.substr((string) $ultima, 0, 10).').',
                ]);
            }
            // No modificar la configuración de una jornada ya registrada hoy.
            $existeAsistencia = DB::table('asistencias')
                ->join('user_control_accesos', 'user_control_accesos.id', '=', 'asistencias.user_control_acceso_id')
                ->where('user_control_accesos.turno_id', $turno->id)
                ->whereDate('asistencias.fecha', '>=', $desde)
                ->exists();
            if ($existeAsistencia) {
                throw ValidationException::withMessages([
                    'aplicar_desde' => 'Hay asistencias registradas desde esta fecha. Elige una fecha posterior para protegerlas.',
                ]);
            }
        }
        return $datos['horarios'];
    }

    private function insertarSemana(Turno $turno, array $horarios, string $desde): void
    {
        foreach ($horarios as $dia) {
            $laborable = (bool) $dia['laborable'];
            DB::table('turno_horarios_semanales')->insert([
                'turno_id' => $turno->id,
                'dia_semana' => (int) $dia['dia_semana'],
                'vigente_desde' => $desde,
                'laborable' => $laborable,
                'hora_inicio' => $laborable ? $dia['hora_inicio'] : null,
                'hora_fin' => $laborable ? $dia['hora_fin'] : null,
                'horas_jornada' => $laborable ? $dia['horas_jornada'] : null,
                'minutos_comida' => $laborable ? $dia['minutos_comida'] : 0,
                'comida_cuenta_jornada' => $laborable && (bool) $dia['comida_cuenta_jornada'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    /**
     * Crear turno.
     */
    public function store(Request $request)
    {
        $data = $this->validateData($request);
        $horarios = $this->validarSemana($request, true);

        $turno = DB::transaction(function () use ($request, $data, $horarios) {
            $turno = Turno::create($data);
            $this->insertarSemana($turno, $horarios, substr((string) $data['vigente_desde'], 0, 10));
            TurnoHistory::create([
                'turno_id' => $turno->id,
                'action' => 'created',
                'changes' => null,
                'snapshot' => array_merge($this->buildSnapshot($turno), [
                    'horario_semanal' => $horarios,
                ]),
                'actor_user_id' => $request->user()?->id,
            ]);
            return $turno;
        });
    
        return response()->json([
            'message' => 'Turno creado correctamente.',
            'turno' => $turno,
        ], 201);
    }

    /**
     * Actualizar turno.
     */
    public function update(
        Request $request,
        Turno $turno
    ) {
        $data = $this->validateData($request);
        $turno = DB::transaction(function () use ($request, $turno, $data) {
            $turno = Turno::query()->lockForUpdate()->findOrFail($turno->id);
            if ($turno->nombre_historico !== null) {
                throw ValidationException::withMessages([
                    'turno' => 'Este turno fue retirado. Su configuración histórica no se puede modificar.',
                ]);
            }
            $before = $this->buildSnapshot($turno);

            // Los descansos virtuales consultan directamente el calendario
            // del turno. No permitir sobrescribir un calendario utilizado
            // en configuraciones laborales de días transcurridos.
            $camposHistoricos = [
                'nombre', 'hora_inicio', 'hora_fin', 'horas_jornada',
                'minutos_comida', 'comida_cuenta_jornada',
                'lunes', 'martes', 'miercoles', 'jueves',
                'viernes', 'sabado', 'domingo',
                'vigente_desde', 'vigente_hasta',
            ];
            $cambioHistorico = false;
            foreach ($camposHistoricos as $campo) {
                $nuevo = $data[$campo] ?? null;
                $anterior = $before[$campo] ?? null;
                // Los booleanos, decimales y fechas pueden tener casts
                // distintos aunque representen el mismo valor.
                if (is_bool($anterior)) {
                    $distinto = (bool) $nuevo !== $anterior;
                } elseif (in_array($campo, ['hora_inicio', 'hora_fin'], true)) {
                    // El formulario usa HH:mm y MySQL HH:mm:ss. No perder segundos reales.
                    $normalizar = static fn ($valor) => strlen((string) $valor) === 5
                        ? $valor.':00' : (string) $valor;
                    $distinto = $normalizar($nuevo) !== $normalizar($anterior);
                } elseif (in_array($campo, ['horas_jornada'], true)) {
                    $distinto = (float) $nuevo !== (float) $anterior;
                } else {
                    $distinto = (string) ($nuevo ?? '') !== (string) ($anterior ?? '');
                }
                if ($distinto) {
                    $cambioHistorico = true;
                } else {
                    // No reescribir campos históricos equivalentes.
                    unset($data[$campo]);
                }
            }

            if ($cambioHistorico) {
                $hoy = now('America/Mexico_City')->toDateString();
                $tieneUsoHistorico = UserControlAcceso::query()
                    ->where('turno_id', $turno->id)
                    ->whereDate('fecha_inicio', '<=', $hoy)
                    ->exists();

                if ($tieneUsoHistorico) {
                    throw ValidationException::withMessages([
                        'turno' => 'Este turno ya tiene historial laboral. '
                            .'Para cambiar horarios o días laborables crea un turno nuevo '
                            .'y asígnalo al empleado (el historial laboral se registrará automáticamente). '
                            .'El turno anterior se conserva para descansos e incidencias.',
                    ]);
                }
            }

            if ($turno->activo && !(bool) $data['activo']) {
                $hoy = now('America/Mexico_City')->toDateString();
                $pendientes = UserControlAcceso::query()->where('turno_id', $turno->id)
                    ->where(fn ($q) => $q->whereNull('fecha_fin')->orWhereDate('fecha_fin', '>=', $hoy))
                    ->count();
                if ($pendientes > 0) {
                    throw ValidationException::withMessages([
                        'activo' => "Hay {$pendientes} asignaciones vigentes o futuras. Reasigna a los colaboradores antes de desactivar el turno.",
                    ]);
                }
                $abiertas = DB::table('asistencias')->whereNull('hora_salida')
                    ->where(function ($q) use ($turno) {
                        $q->where('turno_id_snapshot', $turno->id)
                            ->orWhereIn('user_control_acceso_id', UserControlAcceso::query()
                                ->select('id')->where('turno_id', $turno->id));
                    })->exists();
                if ($abiertas) {
                    throw ValidationException::withMessages([
                        'activo' => 'Existen asistencias abiertas asociadas al turno. Revísalas antes de desactivarlo.',
                    ]);
                }
                if ($request->has('horarios')) {
                    throw ValidationException::withMessages([
                        'horarios' => 'Desactiva el turno sin programar cambios de jornada en la misma operación.',
                    ]);
                }
            }

            $actualizaSemana = $request->has('horarios');
            $horarios = $actualizaSemana ? $this->validarSemana($request, false, $turno) : null;
            $aplicarDesde = $actualizaSemana ? (string) $request->input('aplicar_desde') : null;

            $turno->update($data);
            $turno->refresh();
            $after = $this->buildSnapshot($turno);
            $changes = $this->buildChanges($before, $after);
            if ($horarios !== null) {
                $this->insertarSemana($turno, $horarios, $aplicarDesde);
                $changes['horario_semanal'] = [
                    'before' => 'Versión anterior conservada',
                    'after' => 'Nueva versión desde '.$aplicarDesde,
                ];
            }
            if (!empty($changes)) {
                TurnoHistory::create([
                    'turno_id' => $turno->id,
                    'action' => 'updated',
                    'changes' => $changes,
                    'snapshot' => $after,
                    'actor_user_id' => $request->user()?->id,
                ]);
            }
            return $turno;
        }, 3);

        return response()->json([
            'message' => 'Turno actualizado correctamente.',
            'turno' => $turno,
        ]);
    }

    /**
     * Retiro definitivo de un turno con vigencia histórica.
     * Ejecutar después de concluir la reasignación de colaboradores.
     */
    public function retirar(Request $request, Turno $turno)
    {
        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:100'],
            'vigente_hasta' => ['required', 'date_format:Y-m-d'],
        ]);

        $turnoRetirado = DB::transaction(function () use ($request, $turno, $data) {
            $actual = Turno::query()->lockForUpdate()->findOrFail($turno->id);
            $hasta = $data['vigente_hasta'];
            $nombre = trim($data['nombre']);
            $inicio = $actual->vigente_desde?->format('Y-m-d');
            $finAnterior = $actual->vigente_hasta?->format('Y-m-d');
            $hoy = now('America/Mexico_City')->toDateString();

            if ($actual->nombre_historico !== null) {
                throw ValidationException::withMessages([
                    'turno' => 'Este turno ya fue retirado. Su configuración histórica está protegida.',
                ]);
            }
            if ($nombre === '' || $nombre === $actual->nombre) {
                throw ValidationException::withMessages([
                    'nombre' => 'Indica un nombre de retiro diferente al nombre actual.',
                ]);
            }
            if (($inicio && $hasta < $inicio) || ($finAnterior && $hasta > $finAnterior)) {
                throw ValidationException::withMessages([
                    'vigente_hasta' => 'La fecha de cierre debe estar dentro de la vigencia original del turno.',
                ]);
            }
            // No retirar por adelantado: impedir que el cambio de nombre
            // alcance nuevas asistencias mientras el turno siga vigente.
            if ($hasta >= $hoy) {
                throw ValidationException::withMessages([
                    'vigente_hasta' => 'El retiro definitivo solo se permite cuando la fecha de cierre ya transcurrió.',
                ]);
            }
            $asignaciones = UserControlAcceso::query()
                ->where('turno_id', $actual->id)
                ->where(function ($q) use ($hasta) {
                    $q->whereNull('fecha_fin')->orWhereDate('fecha_fin', '>', $hasta);
                })
                ->count();
            if ($asignaciones > 0) {
                throw ValidationException::withMessages([
                    'turno' => "Hay {$asignaciones} asignaciones laborales sin finalizar al cierre. Reasigna a los colaboradores primero.",
                ]);
            }

            $asistencias = DB::table('asistencias')->where(function ($q) use ($actual) {
                $q->where('turno_id_snapshot', $actual->id)
                    ->orWhereIn('user_control_acceso_id', UserControlAcceso::query()
                        ->select('id')->where('turno_id', $actual->id));
            });
            if ((clone $asistencias)->whereNull('hora_salida')->exists()) {
                throw ValidationException::withMessages([
                    'turno' => 'Existen asistencias abiertas asociadas al turno. Deben revisarse antes de retirarlo.',
                ]);
            }
            if ((clone $asistencias)->whereDate('fecha', '>', $hasta)->exists()) {
                throw ValidationException::withMessages([
                    'turno' => 'Existen asistencias con fecha posterior al cierre solicitado.',
                ]);
            }
            if (DB::table('asistencia_incidencias')
                ->where('turno_id_snapshot', $actual->id)
                ->whereDate('fecha', '>', $hasta)->exists()) {
                throw ValidationException::withMessages([
                    'turno' => 'Existen incidencias posteriores al cierre asociadas a este turno. Deben revisarse sin eliminarlas.',
                ]);
            }
            if (DB::table('turno_horarios_semanales')
                ->where('turno_id', $actual->id)
                ->whereDate('vigente_desde', '>', $hasta)->exists()) {
                throw ValidationException::withMessages([
                    'turno' => 'Existen versiones semanales posteriores al cierre. Deben revisarse antes de retirar el turno.',
                ]);
            }

            $before = $this->buildSnapshot($actual);
            $actual->update([
                'nombre_historico' => $actual->nombre,
                'nombre' => $nombre,
                'vigente_hasta' => $hasta,
                'activo' => false,
            ]);
            $actual->refresh();
            $after = $this->buildSnapshot($actual);
            TurnoHistory::create([
                'turno_id' => $actual->id,
                'action' => 'updated',
                'changes' => $this->buildChanges($before, $after),
                'snapshot' => $after,
                'actor_user_id' => $request->user()?->id,
            ]);
            return $actual;
        });

        return response()->json([
            'message' => 'Turno retirado correctamente. Se conservó su configuración histórica.',
            'turno' => $turnoRetirado,
        ]);
    }

    /** Consulta de candidatos, sin modificar ninguna asignación. */
    public function previsualizarReasignacion(Request $request)
    {
        $data = $this->validarReasignacion($request, false);
        [$origen, $destino] = $this->turnosReasignacion($data);
        $desde = $data['aplicar_desde'];
        $query = UserControlAcceso::query()->with(['user:id,name,email,activo', 'empresa:id,nombre', 'unidadServicio:id,nombre'])
            ->where('turno_id', $origen->id)
            ->whereDate('fecha_inicio', '<=', $desde)
            ->where(fn ($q) => $q->whereNull('fecha_fin')->orWhereDate('fecha_fin', '>=', $desde));
        foreach (['empresa_id', 'unidad_servicio_id', 'tipo_trabajo'] as $campo) {
            if (isset($data[$campo])) $query->where($campo, $data[$campo]);
        }
        if (isset($data['activo'])) {
            $query->whereHas('user', fn ($q) => $q->where('activo', (bool) $data['activo']));
        }
        if (!empty($data['buscar'])) {
            $buscar = trim($data['buscar']);
            $query->whereHas('user', fn ($q) => $q->where(fn ($s) => $s->where('name', 'like', "%{$buscar}%")->orWhere('email', 'like', "%{$buscar}%")));
        }
        $filas = $query->orderBy('user_id')->orderBy('id')->get()->map(function ($asignacion) use ($destino, $desde) {
            $conflictos = $this->conflictosReasignacion($asignacion, $destino, $desde);
            return [
                'asignacion_id' => $asignacion->id,
                'user_id' => $asignacion->user_id,
                'nombre' => $asignacion->user?->name,
                'usuario' => $asignacion->user?->email,
                'activo' => (bool) $asignacion->user?->activo,
                'empresa_id' => $asignacion->empresa_id,
                'empresa' => $asignacion->empresa?->nombre,
                'unidad_servicio_id' => $asignacion->unidad_servicio_id,
                'unidad_servicio' => $asignacion->unidadServicio?->nombre,
                'tipo_trabajo' => $asignacion->tipo_trabajo,
                'kiosco_habilitado' => (bool) $asignacion->kiosco_habilitado,
                'fecha_inicio' => $asignacion->fecha_inicio->toDateString(),
                'fecha_fin' => $asignacion->fecha_fin?->toDateString(),
                'conflictos' => $conflictos,
                'seleccionable' => !$conflictos,
                'version' => $this->versionReasignacion($asignacion, $destino, $desde),
            ];
        })->sortBy('nombre', SORT_NATURAL | SORT_FLAG_CASE)->values();
        return response()->json([
            'origen' => $origen, 'destino' => $destino,
            'aplicar_desde' => $desde,
            'fecha_corte' => \Carbon\Carbon::parse($desde, 'America/Mexico_City')->subDay()->toDateString(),
            'total' => $filas->count(), 'elegibles' => $filas->where('seleccionable', true)->count(),
            'colaboradores' => $filas,
        ]);
    }

    /** Aplica solamente las asignaciones seleccionadas; todo o nada. */
    public function reasignarMasivamente(Request $request)
    {
        $data = $this->validarReasignacion($request, true);
        $actor = $request->user();
        $resultado = DB::transaction(function () use ($data, $actor) {
            [$origen, $destino] = $this->turnosReasignacion($data, true);
            $desde = $data['aplicar_desde'];
            $corte = \Carbon\Carbon::parse($desde, 'America/Mexico_City')->subDay()->toDateString();
            $seleccion = collect($data['seleccion'])->keyBy('asignacion_id');
            $ids = $seleccion->keys()->all();
            // Serializa las modificaciones laborales del mismo colaborador.
            $userIds = UserControlAcceso::query()->whereIn('id', $ids)->pluck('user_id')->unique()->sort()->values();
            $usuarios = \App\Models\User::query()->whereIn('id', $userIds)->orderBy('id')->lockForUpdate()->get()->keyBy('id');
            $asignaciones = UserControlAcceso::query()->whereIn('id', $ids)->orderBy('id')->lockForUpdate()->get();
            if ($asignaciones->count() !== count($ids) || $asignaciones->pluck('user_id')->unique()->count() !== count($ids)) {
                throw ValidationException::withMessages(['seleccion' => 'La selección cambió o contiene más de una asignación del mismo colaborador. Consulta nuevamente.']);
            }
            $errores = [];
            foreach ($asignaciones as $a) {
                if ((int) $a->turno_id !== (int) $origen->id || !$usuarios->has($a->user_id) ||
                    !hash_equals($this->versionReasignacion($a, $destino, $desde), $seleccion[$a->id]['version'])) {
                    $errores[] = "Asignación {$a->id}: los datos cambiaron; vuelve a consultar.";
                    continue;
                }
                foreach ($this->conflictosReasignacion($a, $destino, $desde) as $conflicto) {
                    $errores[] = $usuarios[$a->user_id]->name.': '.$conflicto;
                }
            }
            if ($errores) throw ValidationException::withMessages(['seleccion' => $errores]);
            $historial = app(UsersController::class);
            $nuevas = [];
            foreach ($asignaciones as $a) {
                $usuario = $usuarios[$a->user_id];
                $fin = $a->fecha_fin?->toDateString();
                $anterior = $a->replicate();
                $anterior->id = $a->id;
                $a->update(['fecha_fin' => $corte]);
                $nueva = UserControlAcceso::create([
                    'user_id' => $a->user_id, 'empresa_id' => $a->empresa_id,
                    'unidad_servicio_id' => $a->unidad_servicio_id, 'turno_id' => $destino->id,
                    'tipo_trabajo' => $a->tipo_trabajo, 'kiosco_habilitado' => $a->kiosco_habilitado,
                    'fecha_inicio' => $desde, 'fecha_fin' => $fin,
                ]);
                $historial->registrarHistorialReasignacion($usuario, $actor, $anterior, $nueva, $origen, $destino, $corte);
                $nuevas[] = ['user_id' => $a->user_id, 'asignacion_anterior_id' => $a->id, 'asignacion_nueva_id' => $nueva->id];
            }
            return $nuevas;
        }, 3);
        return response()->json(['message' => 'Reasignación realizada correctamente.', 'total' => count($resultado), 'asignaciones' => $resultado]);
    }

    private function validarReasignacion(Request $request, bool $confirmar): array
    {
        $reglas = [
            'turno_origen_id' => ['required', 'integer', 'exists:turnos,id'],
            'turno_destino_id' => ['required', 'integer', 'different:turno_origen_id', 'exists:turnos,id'],
            'aplicar_desde' => ['required', 'date_format:Y-m-d', 'after_or_equal:'.now('America/Mexico_City')->toDateString()],
        ];
        if ($confirmar) {
            $reglas += ['seleccion' => ['required', 'array', 'min:1', 'max:2000'],
                'seleccion.*.asignacion_id' => ['required', 'integer', 'distinct'],
                'seleccion.*.version' => ['required', 'string', 'size:64']];
        } else {
            $reglas += ['empresa_id' => ['nullable', 'integer', 'exists:empresas,id'],
                'unidad_servicio_id' => ['nullable', 'integer', 'exists:unidades_servicio,id'],
                'tipo_trabajo' => ['nullable', 'in:fijo,mixto_salidas'],
                'activo' => ['nullable', 'boolean'], 'buscar' => ['nullable', 'string', 'max:255']];
        }
        return $request->validate($reglas);
    }

    private function turnosReasignacion(array $data, bool $bloquear = false): array
    {
        $query = Turno::query()->whereIn('id', [$data['turno_origen_id'], $data['turno_destino_id']])->orderBy('id');
        if ($bloquear) $query->lockForUpdate();
        $turnos = $query->get()->keyBy('id');
        $origen = $turnos->get($data['turno_origen_id']);
        $destino = $turnos->get($data['turno_destino_id']);
        $desde = $data['aplicar_desde'];
        if (!$origen || !$destino || $origen->id === $destino->id || !$destino->activo || $destino->nombre_historico !== null ||
            ($destino->vigente_desde && $desde < $destino->vigente_desde->toDateString()) ||
            ($destino->vigente_hasta && $desde > $destino->vigente_hasta->toDateString())) {
            throw ValidationException::withMessages(['turno_destino_id' => 'Selecciona un turno de destino diferente, activo, no retirado y vigente en la fecha de aplicación.']);
        }
        return [$origen, $destino];
    }

    private function conflictosReasignacion(UserControlAcceso $a, Turno $destino, string $desde): array
    {
        $errores = [];
        $inicio = $a->fecha_inicio->toDateString();
        $fin = $a->fecha_fin?->toDateString();
        if ($inicio >= $desde || ($fin && $fin < $desde)) $errores[] = 'La asignación debe comenzar antes de la fecha de aplicación y seguir vigente en esa fecha.';
        if ($destino->vigente_hasta && (!$fin || $fin > $destino->vigente_hasta->toDateString())) $errores[] = 'La vigencia del destino no cubre todo el periodo laboral restante.';
        $otros = UserControlAcceso::query()->where('user_id', $a->user_id)->where('id', '!=', $a->id)
            ->where(fn ($q) => $q->whereNull('fecha_fin')->orWhereDate('fecha_fin', '>=', $inicio));
        if ($fin) $otros->whereDate('fecha_inicio', '<=', $fin);
        if ($otros->exists()) $errores[] = 'Existe otra asignación laboral superpuesta.';
        if (DB::table('asistencias')->where('user_id', $a->user_id)->whereNull('hora_salida')->exists()) $errores[] = 'Tiene asistencias abiertas.';
        foreach (['asistencias' => 'asistencias', 'asistencia_incidencias' => 'incidencias', 'asistencia_entradas_incidencia' => 'entradas extraordinarias'] as $tabla => $label) {
            $q = DB::table($tabla)->where('user_id', $a->user_id)->whereDate('fecha', '>=', $desde);
            if ($fin) $q->whereDate('fecha', '<=', $fin);
            if ($q->exists()) $errores[] = "Tiene {$label} dentro del nuevo periodo; requieren revisión previa.";
        }
        return $errores;
    }

    private function versionReasignacion(UserControlAcceso $a, Turno $destino, string $desde): string
    {
        return hash('sha256', json_encode([$a->getRawOriginal(), $destino->getRawOriginal(), $desde], JSON_THROW_ON_ERROR));
    }

    /**
     * Eliminar turno.
     */
    public function destroy(Turno $turno)
    {
        if ($turno->nombre_historico !== null) {
            throw ValidationException::withMessages([
                'turno' => 'No se puede eliminar un turno retirado: se conserva para consultas históricas.',
            ]);
        }
        $estaEnUso = UserControlAcceso::where(
            'turno_id',
            $turno->id
        )->exists();
    
        if ($estaEnUso) {
            return response()->json([
                'message' =>
                    'No se puede eliminar este turno porque está asociado a uno o más registros de control de acceso. Puedes desactivarlo si ya no deseas utilizarlo.',
            ], 422);
        }
    
        $turno->delete();
    
        return response()->json([
            'message' =>
                'Turno eliminado correctamente.',
        ]);
    }

    /**
     * Estado completo de un turno para historial.
     */
    private function buildSnapshot(Turno $turno): array
    {
        return [
            'nombre' => $turno->nombre,
            'nombre_historico' => $turno->nombre_historico,
            'descripcion' => $turno->descripcion,
            'hora_inicio' => $turno->hora_inicio,
            'hora_fin' => $turno->hora_fin,
            'horas_jornada' => $turno->horas_jornada,
            'minutos_comida' => $turno->minutos_comida,
            'comida_cuenta_jornada' =>
                (bool) $turno->comida_cuenta_jornada,
    
            'lunes' => (bool) $turno->lunes,
            'martes' => (bool) $turno->martes,
            'miercoles' => (bool) $turno->miercoles,
            'jueves' => (bool) $turno->jueves,
            'viernes' => (bool) $turno->viernes,
            'sabado' => (bool) $turno->sabado,
            'domingo' => (bool) $turno->domingo,
    
            'vigente_desde' =>
                $turno->vigente_desde?->format('Y-m-d'),
    
            'vigente_hasta' =>
                $turno->vigente_hasta?->format('Y-m-d'),
    
            'activo' => (bool) $turno->activo,
        ];
    }
    
    /**
     * Obtener únicamente los campos modificados.
     */
    private function buildChanges(
        array $before,
        array $after
    ): array {
        $changes = [];
    
        foreach ($after as $field => $newValue) {
            $oldValue = $before[$field] ?? null;
    
            if ($oldValue !== $newValue) {
                $changes[$field] = [
                    'before' => $oldValue,
                    'after' => $newValue,
                ];
            }
        }
    
        return $changes;
    }

    /**
     * Validaciones comunes de crear / editar.
     */
    private function validateData(Request $request): array
    {
        $data = $request->validate([
            'nombre' => [
                'required',
                'string',
                'max:100',
            ],

            'descripcion' => [
                'nullable',
                'string',
                'max:255',
            ],

            'hora_inicio' => [
                'required',
                'date_format:H:i',
            ],

            'hora_fin' => [
                'required',
                'date_format:H:i',
            ],

            'horas_jornada' => [
                'required',
                'numeric',
                'min:0.25',
                'max:24',
            ],

            'minutos_comida' => [
                'required',
                'integer',
                'min:0',
                'max:600',
            ],

            'comida_cuenta_jornada' => [
                'required',
                'boolean',
            ],

            'lunes' => [
                'required',
                'boolean',
            ],

            'martes' => [
                'required',
                'boolean',
            ],

            'miercoles' => [
                'required',
                'boolean',
            ],

            'jueves' => [
                'required',
                'boolean',
            ],

            'viernes' => [
                'required',
                'boolean',
            ],

            'sabado' => [
                'required',
                'boolean',
            ],

            'domingo' => [
                'required',
                'boolean',
            ],

            'vigente_desde' => [
                'required',
                'date',
            ],

            'vigente_hasta' => [
                'nullable',
                'date',
                'after_or_equal:vigente_desde',
            ],

            'activo' => [
                'required',
                'boolean',
            ],
        ]);

        /*
         * El turno debe tener por lo menos
         * un día laborable.
         */
        $dias = [
            'lunes',
            'martes',
            'miercoles',
            'jueves',
            'viernes',
            'sabado',
            'domingo',
        ];

        $tieneDiaLaborable = collect($dias)
            ->contains(
                fn ($dia) =>
                    (bool) ($data[$dia] ?? false)
            );

        if (!$tieneDiaLaborable) {
            throw ValidationException::withMessages([
                'dias' =>
                    'Selecciona al menos un día laborable.',
            ]);
        }

        return $data;
    }
}