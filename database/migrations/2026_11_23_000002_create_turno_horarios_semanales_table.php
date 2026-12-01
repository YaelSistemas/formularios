<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('turno_horarios_semanales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('turno_id')->constrained('turnos')->cascadeOnDelete();
            // 1=lunes, 7=domingo (ISO 8601).
            $table->unsignedTinyInteger('dia_semana');
            // Cada cambio crea una versión futura, nunca reemplaza las anteriores.
            $table->date('vigente_desde');
            $table->boolean('laborable');
            $table->time('hora_inicio')->nullable();
            $table->time('hora_fin')->nullable();
            $table->decimal('horas_jornada', 5, 2)->nullable();
            $table->unsignedSmallInteger('minutos_comida')->default(0);
            $table->boolean('comida_cuenta_jornada')->default(false);
            $table->timestamps();
            $table->unique(['turno_id', 'dia_semana', 'vigente_desde'], 'turno_dia_inicio_unique');
            $table->index(['turno_id', 'vigente_desde']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('turno_horarios_semanales');
    }
};
