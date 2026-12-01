<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    public function up(): void
    {
        // Verificar que exista el rol base antes de realizar cambios.
        $base = Role::where('name', 'User_Asistencia')
            ->where('guard_name', 'sanctum')
            ->first();

        if (!$base) {
            throw new \RuntimeException(
                'Falta el rol User_Asistencia; no se puede copiar sus permisos.'
            );
        }

        // NULL en registros anteriores: se conserva la regla normal histórica.
        if (!Schema::hasColumn('asistencias', 'jornada_es_becario_snapshot')) {
            Schema::table('asistencias', function (Blueprint $table) {
                $table->boolean('jornada_es_becario_snapshot')->nullable();
            });
        }

        if (!Schema::hasColumn('asistencias', 'jornada_horas_requeridas_snapshot')) {
            Schema::table('asistencias', function (Blueprint $table) {
                $table->decimal('jornada_horas_requeridas_snapshot', 5, 2)->nullable();
            });
        }

        // Crear el rol únicamente si no existe.
        $role = Role::firstOrCreate(
            [
                'name' => 'Asistencia_becario',
                'guard_name' => 'sanctum'
            ],
            [
                'nombre_mostrar' => 'Asistencia becario',
                'descripcion' => 'Jornada especial de 5 horas con comida incluida'
            ]
        );

        // Mismo acceso que User_Asistencia, sin crear permisos inexistentes.
        $role->syncPermissions($base->permissions);

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }

    public function down(): void
    {
        Schema::table('asistencias', function (Blueprint $table) {
            $table->dropColumn([
                'jornada_es_becario_snapshot',
                'jornada_horas_requeridas_snapshot',
            ]);
        });

        Role::where('name', 'Asistencia_becario')
            ->where('guard_name', 'sanctum')->delete();

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
};